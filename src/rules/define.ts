import { LiteralNode } from "../syntax-tree";
import { LineScope, OutputBuilder, PartialRule, Scope } from "../index";

// A group's value in each output, ready for a slot fn to read. Strings are
// trimmed; array outputs trim via their registered kind.
export interface GroupView {
  [output: string]: any;
}

// The groups a rule renders. `g[0]`, `g[1]`, … are positional (inline) groups;
// `g.body` is the primary group — the last positional group for an inline rule,
// or the accumulated content for a line/block.
export interface Groups {
  readonly [i: number]: GroupView;
  readonly length: number;
  readonly body: GroupView;
  // The block opener line (e.g. a `\section`'s heading); empty otherwise.
  readonly head: GroupView;
}

// A slot returns this scope's contribution for one output; the framework folds
// it into the parent. Returning the output's empty value contributes nothing.
export type Slot = (g: Groups, scope: Scope) => any;
export type LiteralSlot = (node: LiteralNode, scope: Scope) => any;

export interface OutputSlots {
  literal?: LiteralSlot;
  inline?: Slot;
  line?: Slot;
  block?: Slot;
}

// How a rule delimits a multi-line block (lifetime). `opens` is the paired case
// (the opener names its closer); `self` is the self-delimiting case: it closes on
// the next same-`family` tag of rank ≤ its own (family defaults to the rule's
// name, so `\-` just closes on the next `\-`). `heading: true` gates the opener
// line (so it becomes g.head, e.g. `\section`'s title) instead of body content.
export type Delimiting =
  | { opens: { close: string } }
  | { self: { rank: number; family?: string; heading?: boolean } };

export interface RuleSpec {
  name?: string;
  aliases?: string[];
  outputs?: { [output: string]: OutputSlots };
  childRules?: PartialRule[];
  // Identity: render this block through the rule named here (replaces getBlockName).
  delegate?: string | ((g: Groups) => string);
  // Lifetime: how this rule delimits a block (replaces collect).
  delimiting?: Delimiting;
}

// How an output folds contributions, plus its empty and group-trim. Defaults to
// string concatenation; array outputs (e.g. `elements`) register their own.
export interface OutputKind {
  empty: any;
  combine(parent: any, contribution: any): any;
  trim(value: any): any;
}

const stringKind: OutputKind = {
  empty: "",
  combine: (parent, contribution) => (parent ?? "") + (contribution ?? ""),
  trim: (value) => (typeof value === "string" ? value.trim() : value),
};

const kinds: { [output: string]: OutputKind } = {};

export function defineOutput(output: string, kind: OutputKind): void {
  kinds[output] = kind;
}

// Self-delimiting rules by name, so a self rule's `collect` can ask whether an
// incoming tag is a same-family peer/ancestor (rank ≤ its own) that closes it.
const selfRules: { [name: string]: { family: string; rank: number } } = {};

function kindOf(output: string): OutputKind {
  return kinds[output] || stringKind;
}

const EMPTY: GroupView = new Proxy(
  {},
  { get: (_target, output: string) => kindOf(output).empty },
);

function viewOf(contents: Record<string, any>): GroupView {
  const view: GroupView = {};
  for (const output of Object.keys(contents)) {
    view[output] = kindOf(output).trim(contents[output]);
  }
  return view;
}

export function groupsOf(scope: Scope): Groups {
  const g: {
    [k: string]: any;
    length: number;
    body: GroupView;
    head: GroupView;
  } = { length: 0, body: EMPTY, head: EMPTY };
  if (scope.type === "inline") {
    const views = scope.groups.map((group) => viewOf(group.contents));
    g.length = views.length;
    views.forEach((view, i) => (g[i] = view));
    g.body = views.length ? views[views.length - 1] : EMPTY;
  } else {
    g.body = viewOf((scope as { contents: Record<string, any> }).contents);
    const line = (scope as { line?: { contents: Record<string, any> } }).line;
    if (line) {
      g.head = viewOf(line.contents);
    }
  }
  return g as Groups;
}

// Groups as seen by a block opener's `delegate`: g[i] are the opener tag's own
// groups and g.body is the opener line's content, so `\begin blockquote` (line
// text) and `\begin{blockquote}` (first group) both resolve to "blockquote".
// Mirrors the old getBlockName.
function openerGroupsOf(line: LineScope): Groups {
  const g: { [k: string]: any; length: number; body: GroupView } = {
    length: 0,
    body: viewOf(line.contents),
  };
  if (line.inline) {
    const views = line.inline.groups.map((group) => viewOf(group.contents));
    g.length = views.length;
    views.forEach((view, i) => (g[i] = view));
  }
  return g as Groups;
}

// Compile the ergonomic (slot × output) spec down to the engine's OutputBuilder.
// inline/line fold their contribution into the parent via the output's kind;
// block produces the block's own contents; literal folds a raw node. A slot may
// read the scope as its second argument for look-behind (e.g. caption's `revised`).
export function defineRule(spec: RuleSpec): PartialRule {
  const outputs: Record<string, Partial<OutputBuilder<any>>> = {};
  for (const output of Object.keys(spec.outputs || {})) {
    const slots = spec.outputs![output];
    const builder: Partial<OutputBuilder<any>> = {};
    if (slots.literal) {
      const fn = slots.literal;
      builder.literal = (node, parent) => {
        const kind = kindOf(output);
        return kind.combine(
          parent.contents[output],
          fn(node, parent) ?? kind.empty,
        );
      };
    }
    if (slots.inline) {
      const fn = slots.inline;
      builder.inline = (scope, parent) => {
        const kind = kindOf(output);
        return kind.combine(
          parent.contents[output],
          fn(groupsOf(scope), scope) ?? kind.empty,
        );
      };
    }
    if (slots.line) {
      const fn = slots.line;
      builder.line = (scope, parent) => {
        const kind = kindOf(output);
        return kind.combine(
          parent.contents[output],
          fn(groupsOf(scope), scope) ?? kind.empty,
        );
      };
    }
    if (slots.block) {
      const fn = slots.block;
      builder.block = (scope) =>
        fn(groupsOf(scope), scope) ?? kindOf(output).empty;
    }
    outputs[output] = builder;
  }
  const rule: PartialRule = { outputs };
  if (spec.name != null) {
    rule.name = spec.name;
  }
  if (spec.aliases) {
    rule.aliases = spec.aliases;
  }
  if (spec.childRules) {
    rule.childRules = spec.childRules;
  }
  // delegate → getBlockName: name the rule this block renders through.
  if (spec.delegate != null) {
    const delegate = spec.delegate;
    rule.getBlockName = (line) =>
      typeof delegate === "function"
        ? delegate(openerGroupsOf(line))
        : delegate;
  }
  // delimiting → collect: synthesize the phase machine.
  if (spec.delimiting && "opens" in spec.delimiting) {
    // Paired (\begin/\end): open, collect, gate-and-close on the named closer.
    const close = spec.delimiting.opens.close;
    rule.collect = (name, collection) => {
      if (collection == null) {
        return "opening";
      } else if (collection === "closing") {
        return "closed";
      } else if (name === close) {
        return "closing";
      }
      return "collecting";
    };
  } else if (spec.delimiting && "self" in spec.delimiting) {
    // Self-delimiting (\section, \-): close on the next same-family tag of rank
    // ≤ mine. The enclosing block's closer is handled by the framework's
    // descendant-unwind, not here. `heading` gates the opener line as g.head.
    const self = spec.delimiting.self;
    const family = self.family ?? (spec.name as string);
    const rank = self.rank;
    const heading = self.heading ?? false;
    if (spec.name != null) {
      selfRules[spec.name] = { family, rank };
    }
    rule.collect = (name, collection) => {
      if (heading && collection == null) {
        return "opening";
      }
      const incoming = name != null ? selfRules[name] : undefined;
      if (incoming && incoming.family === family && incoming.rank <= rank) {
        return "closed";
      }
      return "collecting";
    };
  }
  return rule;
}

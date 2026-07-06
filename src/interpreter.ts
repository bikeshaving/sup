import {
  BoundaryNode,
  ErrorNode,
  LiteralNode,
  NewlineNode,
  Point,
  Position,
  TagNode,
  TextNode,
} from "./syntax-tree";
import Lexer, { LexerState } from "./lexer";

// Small stand-ins for the few lodash helpers this module needs, so the library
// carries no runtime dependencies.

function isPlainObject(value: unknown): boolean {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

// Shallow copy of an array or plain object.
function clone<T>(value: T): T {
  return (Array.isArray(value) ? value.slice() : { ...value }) as T;
}

// Map a plain object's values to a new object with the same keys.
function mapValues<T, U>(
  object: Record<string, T>,
  fn: (value: T, key: string) => U,
): Record<string, U> {
  const result: Record<string, U> = {};
  for (const key of Object.keys(object)) {
    result[key] = fn(object[key], key);
  }
  return result;
}

// A copy of `object` without the given keys.
function omit<T extends object>(object: T, keys: string[]): Partial<T> {
  const result: Partial<T> = { ...object };
  for (const key of keys) {
    delete (result as Record<string, unknown>)[key];
  }
  return result;
}

// Recursive merge (like lodash's): later sources win; plain objects and arrays
// merge by key/index; undefined source values are skipped; functions and class
// instances are assigned as-is. Mutates and returns the first argument.
function merge(target: any, ...sources: any[]): any {
  for (const source of sources) {
    if (source == null) {
      continue;
    }
    for (const key of Object.keys(source)) {
      const sourceValue = source[key];
      if (sourceValue === undefined) {
        continue;
      }
      const targetValue = target[key];
      if (
        (isPlainObject(sourceValue) && isPlainObject(targetValue)) ||
        (Array.isArray(sourceValue) && Array.isArray(targetValue))
      ) {
        merge(targetValue, sourceValue);
      } else {
        target[key] = sourceValue;
      }
    }
  }
  return target;
}

// Deep clone where a customizer may replace a subtree; returning undefined falls
// through to the default clone. Functions and class instances are preserved.
function cloneDeepWith(value: any, customizer: (value: any) => any): any {
  const custom = customizer(value);
  if (custom !== undefined) {
    return custom;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneDeepWith(item, customizer));
  }
  if (isPlainObject(value)) {
    const result: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      result[key] = cloneDeepWith(value[key], customizer);
    }
    return result;
  }
  return value;
}

// The lifecycle of a collecting block, owned by the framework: a block is
// `opening` on its delimiter line (e.g. \begin), `collecting` while it folds
// content lines, `closing` on its terminator line (e.g. \end), then `closed`.
// Rules drive transitions through these phases instead of inventing sentinel
// strings that the interpreter has to recognize.
export type CollectionPhase = "opening" | "collecting" | "closing" | "closed";

// A block stays on the scope stack while it is opening, collecting, or closing.
function isCollecting(phase: CollectionPhase | undefined): boolean {
  return phase === "opening" || phase === "collecting" || phase === "closing";
}

// A block's delimiter lines (opening and closing) contribute nothing to content.
function isBoundary(phase: CollectionPhase | undefined): boolean {
  return phase === "opening" || phase === "closing";
}

export interface GroupScope {
  type: "group";
  contents: Record<string, any>;
  position: Position;
  path: string[];
  name: string;
  open: BoundaryNode;
  close?: BoundaryNode;
}

export interface InlineScope {
  type: "inline";
  groups: GroupScope[];
  position: Position;
  path: string[];
  name: string;
  tag: TagNode;
}

export interface LineScope {
  type: "line";
  contents: Record<string, any>;
  position: Position;
  path: string[];
  taggable: boolean;
  revised: boolean;
  name?: string;
  tag?: TagNode;
  inline?: InlineScope;
  buffer?: TextNode | ErrorNode;
}

export interface BlockScope {
  type: "block";
  contents: Record<string, any>;
  position: Position;
  path: string[];
  revised: boolean;
  collection: CollectionPhase | undefined;
  name: string;
  tag: TagNode;
  inline: InlineScope;
  line: LineScope;
  buffer?: LineScope | BlockScope;
}

export interface RootScope {
  type: "root";
  contents: Record<string, any>;
  position: Position;
  path: [];
  ended: boolean;
  buffer?: LineScope | BlockScope;
}

export type Scope =
  | GroupScope
  | InlineScope
  | LineScope
  | BlockScope
  | RootScope;

export interface OutputBuilder<T> {
  literal(this: Rule, node: LiteralNode, scope: GroupScope | LineScope): T;
  inline(this: Rule, inline: InlineScope, scope: GroupScope | LineScope): T;
  // A line folds into its containing block, or into the root at end of input.
  line(
    this: Rule,
    line: LineScope | BlockScope,
    scope: BlockScope | RootScope,
  ): T;
  // The root is also finalized through `block` when the document ends.
  block(this: Rule, block: BlockScope | RootScope): T;
}

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any>>>;
  childRules?: PartialRule[];
  collect?(
    this: Rule,
    name: string | undefined,
    collection: CollectionPhase | undefined,
  ): CollectionPhase | undefined;
  getBlockName?(line: LineScope): string | undefined;
  reviseLine?: boolean;
  endOutput?: boolean;
}

// TODO: fix types b/c default rule doesn’t have anything besides outputs
export interface Rule {
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any>>;
  childRules: Rule[];
  collect(
    name: string | undefined,
    collection: CollectionPhase | undefined,
  ): CollectionPhase | undefined;
  getBlockName(line: LineScope): string | undefined;
  reviseLine: boolean;
  endOutput: boolean;
}

function cloneRule(rule: Rule): Rule {
  return cloneDeepWith(rule, (value) => {
    if (value instanceof Interpreter) {
      return value;
    }
  });
}

interface RuleCache {
  [name: string]: {
    rule: Rule;
    childCache: RuleCache;
  };
}

const noopBuilder: OutputBuilder<undefined> = {
  literal: () => undefined,
  inline: () => undefined,
  line: () => undefined,
  block: () => undefined,
};

const textBuilder: OutputBuilder<string> = {
  literal(node, parent) {
    // Text and stray specials (error nodes) render their characters; a stray
    // "{" or "}" appears literally rather than being dropped.
    if (node.type !== "text" && node.type !== "error") {
      return parent.contents.text;
    }
    return parent.contents.text + node.value;
  },
  inline(scope, parent) {
    if (scope.groups.length === 0) {
      return parent.contents.text;
    }
    return (
      parent.contents.text +
      scope.groups[scope.groups.length - 1].contents.text.trim()
    );
  },
  line(scope, parent) {
    return parent.contents.text + scope.contents.text.trim() + "\n";
  },
  block(scope) {
    const text = scope.contents.text.trim();
    return text && text + "\n";
  },
};

export interface InterpretPartialOptions {
  endOfInput: boolean;
}

export interface InterpreterState extends LexerState {
  scopes: Scope[];
}

// A rule extension is a bundle a standard-library module exports: the outputs it
// introduces (`initial`), an optional override of the default rule, and its
// rules. Extensions are merged in registration order by the interpreter.
export interface RuleExtension {
  initial?: Record<string, any>;
  defaultRule?: PartialRule;
  rules?: PartialRule[];
}

const defaultRule: Rule = {
  aliases: [],
  childRules: [],
  outputs: { text: textBuilder },
  collect: () => undefined,
  getBlockName: () => undefined,
  reviseLine: false,
  endOutput: false,
};

export default class Interpreter {
  initial: Record<string, any>;
  defaultRule: Rule;

  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};

  constructor(ruleExtensions: RuleExtension[] = []) {
    this.initial = { text: "" };
    this.defaultRule = defaultRule;
    ruleExtensions.forEach((re) => this.extend(re));
  }

  extend({ initial = {}, defaultRule = {}, rules = [] }: RuleExtension): void {
    merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.updateRuleCache(rules);
  }

  getRule(name: string | undefined, path: string[]): Rule | undefined {
    if (name == null) {
      return undefined;
    }
    let ruleCache = this.ruleCache;
    for (const parent of path) {
      const childCache = ruleCache[parent] && ruleCache[parent].childCache;
      ruleCache = { ...ruleCache, ...childCache };
    }
    return ruleCache[name] && ruleCache[name].rule;
  }

  protected completeRule(partialRule: PartialRule, path: string[] = []): Rule {
    let rule =
      partialRule.name != null
        ? this.getRule(partialRule.name, path) || this.defaultRule
        : this.defaultRule;
    rule = cloneRule(rule);
    rule.outputs = mapValues(this.initial, (_, key) =>
      merge(
        {},
        noopBuilder,
        this.defaultRule.outputs[key],
        rule.outputs[key],
        partialRule.outputs && partialRule.outputs[key],
      ),
    );

    const names = new Set(
      partialRule.childRules
        ? partialRule.childRules.map((rule) => rule.name)
        : [],
    );
    rule.childRules = rule.childRules
      .filter((rule) => !names.has(rule.name))
      .concat((partialRule.childRules || []) as Rule[])
      .map((childRule) => {
        return this.completeRule(
          childRule,
          partialRule.name != null ? [...path, partialRule.name] : path,
        );
      });
    return merge(rule, omit(partialRule, ["outputs", "childRules"]));
  }

  protected createRuleCache(rules: Rule[]): RuleCache {
    let ruleCache: RuleCache = {};
    for (const rule of rules) {
      if (rule.name != null) {
        const value = {
          rule,
          childCache: this.createRuleCache(rule.childRules),
        };
        ruleCache[rule.name] = value;
        for (const alias of rule.aliases) {
          ruleCache[alias] = value;
        }
      }
    }
    return ruleCache;
  }

  protected updateRuleCache(rules: PartialRule[]): void {
    const names = new Set(rules.map((rule) => rule.name));
    this.rules = this.rules
      .filter((rule) => !names.has(rule.name))
      .concat(rules as Rule[])
      .map((rule) => this.completeRule(rule));
    merge(this.ruleCache, this.createRuleCache(this.rules));
  }

  interpret(input: string): Record<string, any> {
    const state = this.interpretPartial(input, undefined, { endOfInput: true });
    const scope = state.scopes[0];
    if (scope.type !== "root") {
      throw new Error("Invalid scope");
    } else if (state.scopes.length > 1) {
      throw new Error("Length of scopes is greater than 1 at end of input");
    }
    return scope.contents;
  }

  interpretPartial(
    input: string,
    state?: InterpreterState,
    { endOfInput = false }: Partial<InterpretPartialOptions> = {},
  ): InterpreterState {
    let lexer: Lexer;
    let scopes: Scope[];
    if (state) {
      const { scopes: scopes1, ...lexerState } = state;
      lexer = new Lexer(input, lexerState, { endOfInput });
      scopes = clone(scopes1);
    } else {
      lexer = new Lexer(input, undefined, { endOfInput });
      const start = lexer.point();
      scopes = [
        {
          type: "root",
          contents: clone(this.initial),
          position: { start, end: start },
          path: [],
          ended: false,
        },
      ];
    }
    for (const node of lexer) {
      let scope: Scope = scopes.pop()!;
      if (scope.type === "block" || scope.type === "root") {
        scopes.push(scope);
        scope = {
          type: "line",
          contents: clone(this.initial),
          position: {
            start: node.position.start,
            end: node.position.end,
          },
          path: scope.path,
          taggable: true,
          revised: false,
        };
      }
      switch (node.type) {
        case "text":
        case "error": {
          // "\\a " or "\\a}"
          if (scope.type === "inline") {
            const parent = scopes.pop()!;
            scope = this.interpretInline(scope, parent);
          } else if (scope.type === "line" && scope.taggable) {
            scope = { ...scope, taggable: !node.value.trim() } as LineScope;
            if (!scope.taggable) {
              scope = this.updateBlockScopes(scope, scopes);
            }
          }

          if (scope.type === "line" && scope.taggable) {
            scope = { ...scope, buffer: node };
          } else {
            scope = this.interpretLiteral(node, scope);
          }
          break;
        }
        case "tag": {
          // "\\a\\b"
          if (scope.type === "inline") {
            const parent = scopes.pop()!;
            scope = this.interpretInline(scope, parent);
          } else if (scope.type === "line" && scope.taggable) {
            scope = this.updateBlockScopes(scope, scopes, node);
          }

          scopes.push(scope);
          scope = {
            type: "inline",
            groups: [],
            position: {
              start: node.position.start,
              end: node.position.end,
            },
            path: scope.name ? scope.path.concat(scope.name) : scope.path,
            name: node.name,
            tag: node,
          };
          break;
        }
        case "boundary": {
          if (scope.type === "group") {
            scope = this.closeGroup(scope, node);
            const parent = scopes.pop()!;
            scope = this.interpretGroup(scope, parent);
          } else if (scope.type !== "inline") {
            throw new Error("Invalid scope");
            // "\\a{\\b{}}"
          } else if (node.value === "}") {
            const parent = scopes.pop()!;
            scope = this.interpretInline(scope, parent);
            if (scope.type !== "group") {
              throw new Error("Invalid scope");
            }
            scope = this.closeGroup(scope, node);
            const grandparent = scopes.pop()!;
            scope = this.interpretGroup(scope, grandparent);
          } else {
            scopes.push(scope);
            scope = {
              type: "group",
              contents: clone(this.initial),
              position: {
                start: node.position.start,
                end: node.position.end,
              },
              path: scope.path,
              name: scope.name,
              open: node,
            };
          }
          break;
        }
        case "newline": {
          while (scopes.length > 1 && scope.type !== "line") {
            switch (scope.type) {
              case "group": {
                const parent = scopes.pop()!;
                scope = this.closeGroup(scope, node);
                scope = this.interpretGroup(scope, parent);
                break;
              }
              case "inline": {
                const parent = scopes.pop()!;
                scope = this.interpretInline(scope, parent);
                break;
              }
              default: {
                throw new Error("Invalid scope");
              }
            }
          }
          if (scope.type !== "line") {
            throw new Error("Invalid scope");
          }
          let parent: Scope;
          if (scope.name) {
            parent = this.createBlock(scope);
            const rule = this.getRule(scope.name, scope.path);
            if (rule && rule.reviseLine) {
              let grandparent = scopes.pop()!;
              if (grandparent.type !== "block" && grandparent.type !== "root") {
                throw new Error("Invalid scope");
              }
              if (grandparent.buffer) {
                const buffer = { ...grandparent.buffer, revised: true };
                parent = { ...parent, buffer };
                grandparent = { ...grandparent, buffer: undefined };
              }
              scopes.push(grandparent);
            }
          } else {
            parent = scopes.pop()!;
          }
          scope = this.closeLine(scope, node);
          scope = this.interpretLine(scope, parent);
          break;
        }
      }
      scopes.push(scope);
    }
    if (endOfInput) {
      this.finalize(scopes, lexer.point());
    }
    return { ...lexer.state, scopes };
  }

  // At end of input, close every still-open scope into its parent so the
  // document reduces to the single root scope. This mirrors the per-token
  // unwinds (a newline closing inlines/groups, a "}" closing a group) but runs
  // all the way up regardless of what is left open. Mutates `scopes` in place.
  protected finalize(scopes: Scope[], end: Point): void {
    let scope = scopes.pop()!;
    while (scopes.length && scope.type !== "root") {
      scope = { ...scope, position: { start: scope.position.start, end } };
      switch (scope.type) {
        case "group": {
          const parent = scopes.pop()!;
          scope = this.interpretGroup(scope, parent);
          break;
        }
        case "inline": {
          const parent = scopes.pop()!;
          scope = this.interpretInline(scope, parent);
          break;
        }
        case "line": {
          const buffer = scope.buffer;
          if (buffer) {
            scope = { ...scope, buffer: undefined };
            scope = this.interpretLiteral(buffer, scope) as LineScope;
          }
          const parent = scope.name ? this.createBlock(scope) : scopes.pop()!;
          scope = this.interpretLine(scope, parent);
          break;
        }
        case "block": {
          const parent = scopes.pop()!;
          scope = this.interpretBlock(scope) as BlockScope;
          scope = this.interpretLine(scope, parent);
          break;
        }
      }
    }
    if (scope.type !== "root") {
      throw new Error("Invalid scope");
    }
    scope = { ...scope, position: { start: scope.position.start, end } };
    scope = this.interpretBlock(scope);
    scopes.push(scope);
  }

  createBlock(scope: LineScope): BlockScope {
    const rule = this.getRule(scope.name, scope.path);
    const name = (rule && rule.getBlockName(scope)) || scope.name;
    if (!name) {
      throw new Error("Can't create block with anonymous line");
    }
    return {
      type: "block",
      contents: clone(this.initial),
      position: {
        start: scope.position.start,
        end: scope.position.end,
      },
      path: scope.path,
      name,
      tag: scope.tag!,
      inline: scope.inline!,
      line: scope,
      revised: false,
      collection: rule && rule.collect(scope.name, undefined),
    };
  }

  interpretLiteral(node: LiteralNode, scope: Scope): GroupScope | LineScope {
    if (scope.type !== "group" && scope.type !== "line") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    return {
      ...scope,
      contents: mapValues(scope.contents, (_, key) => {
        return rule.outputs[key].literal.call(rule, node, scope);
      }),
      position: {
        start: scope.position.start,
        end: node.position.end,
      },
    };
  }

  closeGroup(scope: GroupScope, node: BoundaryNode | NewlineNode): GroupScope {
    return {
      ...scope,
      close: node.type === "boundary" ? node : undefined,
      position: {
        start: scope.position.start,
        end: node.type === "boundary" ? node.position.end : node.position.start,
      },
    };
  }

  interpretGroup(scope: GroupScope, parent: Scope): InlineScope {
    if (parent.type !== "inline") {
      throw new Error("Invalid scope");
    }
    return {
      ...parent,
      groups: parent.groups.concat(scope),
      position: { start: parent.position.start, end: scope.position.end },
    };
  }

  interpretInline(scope: InlineScope, parent: Scope): GroupScope | LineScope {
    if (parent.type !== "group" && parent.type !== "line") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    const contents = mapValues(this.initial, (_, key) => {
      return rule.outputs[key].inline.call(
        rule,
        scope,
        parent as GroupScope | LineScope,
      );
    });
    if (parent.type === "line" && parent.taggable) {
      parent = { ...parent, taggable: false, inline: scope };
    }
    return {
      ...parent,
      contents,
      position: { start: parent.position.start, end: scope.position.end },
    };
  }

  // Does the incoming tag terminate (gate-and-close, or close) some block deeper
  // on the stack? If so, the block being unwound is a descendant of it and must
  // close even if it would otherwise keep collecting. This is what lets a
  // self-delimiting child (\-) close when its enclosing block (\end) closes,
  // without the child rule hard-coding the closer's name.
  protected terminatesBelow(scopes: Scope[], tag?: TagNode): boolean {
    if (!tag) {
      return false;
    }
    for (let i = scopes.length - 1; i >= 0; i--) {
      const scope = scopes[i];
      if (scope.type !== "block") {
        continue;
      }
      const name = (scope.line && scope.line.name) || scope.name;
      const rule = this.getRule(name, scope.path);
      const phase = rule && rule.collect(tag.name, scope.collection);
      // Only a paired closer (→ "closing", e.g. \end gating its block) unwinds
      // descendants. A self-sibling close (→ "closed", e.g. the next \-) is
      // scoped to its own list and must not reach across an enclosing block.
      if (phase === "closing") {
        return true;
      }
    }
    return false;
  }

  // TODO: return [LineScope, Scope[]] tuple instead of relying on mutations
  updateBlockScopes(
    line: LineScope,
    scopes: Scope[],
    tag?: TagNode,
  ): LineScope {
    let scope = scopes.pop()!;
    while (scopes.length) {
      if (scope.type !== "block") {
        throw new Error("Invalid scope");
      }
      const name = (scope.line && scope.line.name) || scope.name;
      const rule = this.getRule(name, scope.path);
      scope = {
        ...scope,
        collection: rule && rule.collect(tag && tag.name, scope.collection),
      };
      // Keep this block open unless the incoming tag terminates it (closing) or
      // terminates an ancestor below it (descendant-unwind): a self-delimiting
      // child like \- closes when its enclosing block does, without naming it.
      if (
        isCollecting(scope.collection) &&
        (scope.collection === "closing" || !this.terminatesBelow(scopes, tag))
      ) {
        break;
      }
      scope = this.interpretBlock(scope) as BlockScope;
      const parent = scopes.pop()!;
      scope = this.interpretLine(scope, parent);
    }
    scopes.push(scope);
    const path =
      scope.type === "block" && scope.name
        ? scope.path.concat(scope.name)
        : scope.path;
    line = { ...line, path, name: tag && tag.name, tag };
    const buffer = line.buffer;
    if (buffer) {
      line = { ...line, buffer: undefined };
      line = this.interpretLiteral(buffer, line) as LineScope;
    }
    return line;
  }

  closeLine(line: LineScope, node: NewlineNode): LineScope {
    const buffer = line.buffer;
    if (buffer) {
      line = { ...line, buffer: undefined };
      line = this.interpretLiteral(buffer, line) as LineScope;
    }
    return this.interpretLiteral(node, line) as LineScope;
  }

  interpretLine(
    scope: LineScope | BlockScope,
    parent: Scope,
  ): BlockScope | RootScope {
    if (parent.type !== "block" && parent.type !== "root") {
      throw new Error("Invalid scope");
    }

    let container: BlockScope | RootScope = {
      ...parent,
      position: { start: parent.position.start, end: scope.position.end },
    };

    // A block's delimiter lines (its \begin and \end) contribute nothing to its
    // content; the framework gates them via the collection phase, so no rule
    // needs to recognize a sentinel.
    if (container.type === "block" && isBoundary(container.collection)) {
      return container;
    } else if (container.type === "root" && container.ended) {
      return container;
    }

    const buffer = container.buffer;
    container = { ...container, buffer: scope };
    if (!buffer) {
      return container;
    }

    if (container.type === "root" && !container.ended) {
      const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
      container = { ...container, ended: rule.endOutput };
    }

    const rule =
      (buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
      (container.type === "block" &&
        this.getRule(container.name, container.path)) ||
      this.defaultRule;

    return {
      ...container,
      contents: mapValues(this.initial, (_, key) => {
        return rule.outputs[key].line.call(rule, buffer, container);
      }),
    };
  }

  interpretBlock(scope: BlockScope | RootScope): BlockScope | RootScope {
    const rule =
      (scope.type === "block" && this.getRule(scope.name, scope.path)) ||
      this.defaultRule;
    if (scope.buffer) {
      const buffer = scope.buffer;
      scope = { ...scope, buffer: undefined };
      const rule1 =
        (buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
        rule;
      scope = {
        ...scope,
        contents: mapValues(this.initial, (_, key) => {
          return rule1.outputs[key].line.call(rule1, buffer, scope);
        }),
      };
    }

    return {
      ...scope,
      contents: mapValues(this.initial, (_, key) => {
        return rule.outputs[key].block.call(rule, scope);
      }),
    };
  }
}

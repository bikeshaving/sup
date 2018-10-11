import {
  clone,
  cloneDeep,
  cloneDeepWith,
  mapValues,
  merge,
  omit,
} from "lodash";

import {
  ErrorNode,
  GroupNode,
  InlineNode,
  LineNode,
  LiteralNode,
  NewlineNode,
  Node,
  Point,
  Position,
  RootNode,
} from "./syntax-tree";
export * from "./syntax-tree";

import Scope from "./scope";
import Cursor from "./cursor";

const initialPoint: Point = { offset: 0, line: 1, column: 1 };

const initialGroup: GroupNode = {
  type: "group",
  children: [],
  data: {},
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialLine: LineNode = {
  type: "line",
  children: [],
  data: {},
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialRoot: RootNode = {
  type: "root",
  children: [],
  data: {},
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

function getNode(root: RootNode, path: number[]): Node {
  let node: Node | undefined = root;
  for (const p of path) {
    node = node.children && node.children[p];
    if (node == null) {
      throw new Error(`Node not found for path [${path.join(", ")}]`);
    }
  }
  return node;
}

export interface ParseError {
  message: string;
  position: Position;
}

export type TruncateStrategy = "beforeMain" | "afterMain" | "aroundMain";

export interface OutputBuilder<T, U> {
  truncate?: TruncateStrategy;
  // TODO: rename to literal?
  text(this: Rule, node: LiteralNode, state: ParseState): U;
  // TODO: rename to inline
  tag(this: Rule, node: InlineNode, state: ParseState): U;
  line(this: Rule, node: LineNode, state: ParseState): U;
  block(this: Rule, node: LineNode | RootNode, state: ParseState): U;
  join(this: Rule, output1: T, output2: U): T;
}

export type RuleType = "default" | "revision" | "begin" | "end" | "main";

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  type?: RuleType;
  dataType?: "object" | "array";
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any, any>>>;
  childRules?: PartialRule[];
  consume?(this: Rule, that: Rule | undefined, prev: any): any;
}

export interface Rule {
  interpreter: Interpreter;
  type: RuleType;
  dataType?: "object" | "array";
  // TODO: fix types b/c default rule doesn’t have a name
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any, any>>;
  childRules: Rule[];
  consume(that: Rule | undefined, prev: any): any;
}

export interface PartialParse {
  type: "tag" | "escape";
  start: Point;
  value: string;
}

export interface ParseOptions {
  partial: boolean;
  interpret: boolean;
}

export interface ParseScopeData {
  type: string;
  nodePath: number[];
  rulePath: string[];
  name: string | undefined;
  tagPath: number[] | undefined;
  // TODO: clarify type
  data: Record<string, any> | undefined;
  revisionData: Record<string, any> | undefined;
  consumeResult: any;
  begin: boolean;
  main: boolean;
}

export interface ParseState {
  start: Point;
  root: RootNode;
  errors: ParseError[];
  escape: string;
  lineStarted: boolean;
  lineTaggable: boolean;
  truncate?: Record<string, TruncateStrategy | undefined>;
  scope: Scope<ParseScopeData>;
  partial?: PartialParse;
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

const noopBuilder: OutputBuilder<undefined, undefined> = {
  text: () => undefined,
  tag: () => undefined,
  line: () => undefined,
  block: () => undefined,
  join: () => undefined,
};

const textBuilder: OutputBuilder<string, string> = {
  truncate: "aroundMain",
  tag(node) {
    if (node.children.length === 0) {
      return "";
    }
    return node.children[node.children.length - 1].data.text.trim();
  },
  text(node) {
    if (node.type !== "text") {
      return "";
    }
    return node.value;
  },
  line(node) {
    const text = node.data.text.trim();
    return text && text + "\n";
  },
  block(node) {
    return node.data.text;
  },
  join(a, b) {
    return a + b;
  },
};

export class Interpreter {
  public initial = { text: "" };
  public defaultRule: Rule = {
    interpreter: this,
    childRules: [],
    aliases: [],
    // TODO: this type not detected by eslint
    /* eslint-disable-next-line no-unused-vars */
    consume(this: Rule) {
      return this.type === "begin";
    },
    outputs: {
      text: textBuilder,
    },
    type: "default",
  };
  public rootRule: Rule = this.defaultRule;
  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};
  protected readonly defaultParseOptions: ParseOptions = {
    partial: false,
    interpret: false,
  };
  protected parseOptions = this.defaultParseOptions;

  protected readonly initialState: ParseState = {
    start: clone(initialPoint),
    root: cloneDeep(initialRoot),
    errors: [],
    escape: "",
    lineStarted: false,
    lineTaggable: true,
    truncate: undefined,
    scope: new Scope({
      type: "block",
      nodePath: [],
      rulePath: [],
      tagPath: undefined,
      name: undefined,
      data: undefined,
      revisionData: undefined,
      consumeResult: undefined,
      begin: false,
      main: false,
    }),
  };

  constructor(ruleExtensions: any[] = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({
    initial = {},
    defaultRule = {},
    rootRule = {},
    rules = [],
  }): void {
    merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.rootRule = this.completeRule(rootRule, { isRoot: true });
    this.updateRuleCache(rules);
  }

  public getRule(name: string | undefined, path: string[]): Rule | undefined {
    if (name == null) {
      return name;
    }
    let ruleCache = this.ruleCache;
    for (const parent of path) {
      const childCache = ruleCache[parent] && ruleCache[parent].childCache;
      ruleCache = { ...ruleCache, ...childCache };
    }
    return ruleCache[name] && ruleCache[name].rule;
  }

  public parse(
    input: string,
    state: ParseState = this.initialState,
    options?: Partial<ParseOptions>,
  ): ParseState {
    this.parseOptions = Object.assign({}, this.defaultParseOptions, options);
    state = cloneDeep(state);
    if (this.parseOptions.interpret) {
      state.root.data = cloneDeep(this.initial);
      state.scope.set("data", mapValues(this.initial, () => ({})));
    }
    const cursor = new Cursor(input, state.start);
    if (state.partial) {
      switch (state.partial.type) {
        case "tag": {
          this.readTag(cursor, state);
          break;
        }
        case "escape": {
          if (state.escape) {
            this.readEscape(cursor, state);
          } else {
            this.readEscapeStart(cursor, state);
          }
          break;
        }
      }
    }
    while (!cursor.done()) {
      if (state.escape) {
        this.readEscape(cursor, state);
        continue;
      } else if (!state.lineStarted) {
        this.startLine(cursor, state);
      }
      const ch = cursor.peek() as string;
      switch (ch) {
        case "\\": {
          this.readTag(cursor, state);
          break;
        }
        case "{": {
          this.readGroupStart(cursor, state);
          break;
        }
        case "}": {
          this.readGroupEnd(cursor, state);
          break;
        }
        case "|": {
          this.readEscapeStart(cursor, state);
          break;
        }
        case "\r":
        case "\n": {
          this.readNewline(cursor, state);
          break;
        }
        default: {
          this.readText(cursor, state);
          break;
        }
      }
    }
    if (!this.parseOptions.partial) {
      while (state.scope.get("type") !== "block") {
        if (state.scope.parent == null) {
          throw new Error("Invalid scope");
        }
        const current = getNode(state.root, state.scope.get("nodePath"));
        if (current.type !== "inline") {
          current.position.end = clone(cursor.point);
        }
        if (this.parseOptions.interpret) {
          switch (current.type) {
            case "group": {
              const buffer = current.children[current.children.length - 1];
              if (buffer != null && buffer.type === "text") {
                current.data = this.interpretLiteral(
                  buffer,
                  state,
                  current.data,
                );
              }
              break;
            }
            case "inline": {
              const parent = getNode(
                state.root,
                state.scope.parent.get("nodePath"),
              ) as GroupNode | LineNode;
              parent.data = this.interpretInline(current, state, parent.data);
              break;
            }
            case "line": {
              const buffer = current.children[current.children.length - 1];
              if (buffer != null && buffer.type === "text") {
                current.data = this.interpretLiteral(
                  buffer,
                  state,
                  current.data,
                );
              }
              const parent = getNode(
                state.root,
                state.scope.parent.get("nodePath"),
              ) as LineNode | RootNode;
              parent.data = this.interpretLine(current, state, parent.data);
              break;
            }
          }
        }
        state.scope = state.scope.parent;
      }
      if (this.parseOptions.interpret) {
        while (state.scope.parent != null) {
          const current = getNode(
            state.root,
            state.scope.get("nodePath"),
          ) as LineNode;
          this.updateData(state, current.data);
          const parent = getNode(
            state.root,
            state.scope.parent.get("nodePath"),
          ) as LineNode | RootNode;
          if (!state.scope.get("name")) {
            state.scope = state.scope.parent;
            let scope: Scope<ParseScopeData> | undefined = state.scope;
            let rule: Rule = this.defaultRule;
            while (scope != null) {
              const name = scope.get("name");
              if (name) {
                const rule1 = this.getRule(name, scope.get("rulePath"));
                rule = rule1 || rule;
                if (rule1) {
                  break;
                }
              }
              scope = scope.parent;
            }
            parent.data = this.join(rule, parent.data, current.data);
          } else {
            current.data = this.interpretBlock(current, state);
            state.scope = state.scope.parent;
            parent.data = this.interpretLine(
              { ...current, wrapped: true },
              state,
              parent.data,
            );
          }
        }
        state.root.data = this.interpretBlock(state.root, state);
      }
      state.root.position.end = clone(cursor.point);
    }
    return state;
  }

  // TODO: pass state into interpret
  public interpret(text: string): Record<string, any> {
    const state = this.parse(text, undefined, { interpret: true });
    return state.root.data;
  }

  protected startLine(cursor: Cursor, state: ParseState): void {
    const line = cloneDeep(initialLine);
    if (this.parseOptions.interpret) {
      line.data = cloneDeep(this.initial);
    }
    line.position.start = clone(cursor.point);
    line.position.end = clone(cursor.point);
    state.root.children.push(line);
    state.scope = state.scope.childScope(({ name, rulePath }) => ({
      type: "line",
      nodePath: [state.root.children.length - 1],
      rulePath: name ? rulePath.concat(name) : rulePath,
      tagPath: undefined,
      name: undefined,
      begin: false,
    }));
    state.lineStarted = true;
    state.lineTaggable = true;
  }

  private readonly nameRegExp = /([^\s\\{}|]+)/g;
  protected readTag(cursor: Cursor, state: ParseState): void {
    let start = clone(cursor.point);
    let name = "";
    if (state.partial) {
      start = state.partial.start;
      name = state.partial.value;
      state.partial = undefined;
    } else {
      if (state.scope.get("type") === "inline") {
        if (state.scope.parent == null) {
          throw new Error("Invalid scope");
        }
        if (this.parseOptions.interpret) {
          const tag = getNode(
            state.root,
            state.scope.get("nodePath"),
          ) as InlineNode;
          const current = getNode(
            state.root,
            state.scope.parent.get("nodePath"),
          ) as GroupNode | LineNode;
          current.data = this.interpretInline(tag, state, current.data);
        }
        state.scope = state.scope.parent;
      } else if (this.parseOptions.interpret) {
        const current = getNode(state.root, state.scope.get("nodePath")) as
          | LineNode
          | GroupNode;
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          current.data = this.interpretLiteral(buffer, state, current.data);
        }
      }
      cursor.next();
    }
    name += cursor.consumeWhile(this.nameRegExp);
    if (cursor.done()) {
      state.partial = {
        type: "tag",
        start,
        value: name,
      };
      return;
    }
    const escape = !name;
    name = name || cursor.next();
    const end = clone(cursor.point);
    const tag: InlineNode = {
      type: "inline",
      position: { start, end },
      name,
      children: [],
    };
    if (escape) {
      tag.escape = true;
    }
    const current = getNode(state.root, state.scope.get("nodePath")) as
      | LineNode
      | GroupNode;
    current.children.push(tag);
    if (this.parseOptions.interpret && state.lineTaggable) {
      state.scope.set(
        "tagPath",
        state.scope.get("nodePath").concat(current.children.length - 1),
      );
      state.scope.set("name", name);
    }
    state.scope = state.scope.childScope(({ name, nodePath, rulePath }) => ({
      type: "inline",
      nodePath: nodePath.concat(current.children.length - 1),
      rulePath: name ? rulePath.concat(name) : rulePath,
      name: tag.name,
      tagPath: undefined,
      begin: false,
    }));
  }

  protected readGroupStart(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "inline") {
      const group: GroupNode = cloneDeep(initialGroup);
      group.position.start = clone(start);
      group.position.end = clone(cursor.point);
      const tag = getNode(state.root, state.scope.get("nodePath")) as InlineNode;
      tag.children.push(group);
      if (this.parseOptions.interpret) {
        group.data = cloneDeep(this.initial);
      }
      state.scope = state.scope.childScope(({ nodePath }) => ({
        type: "group",
        nodePath: nodePath.concat(tag.children.length - 1),
        tagPath: undefined,
        begin: false,
      }));
    } else {
      const current = getNode(state.root, state.scope.get("nodePath")) as
        | LineNode
        | GroupNode;
      const error: ErrorNode = {
        type: "error",
        value,
        position: { start, end: clone(cursor.point) },
      };
      if (this.parseOptions.interpret) {
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          current.data = this.interpretLiteral(buffer, state, current.data);
        }
        current.data = this.interpretLiteral(error, state, current.data);
      }
      current.children.push(error);
      state.errors.push({
        message: 'Unexpected "{"',
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readGroupEnd(cursor: Cursor, state: ParseState): void {
    if (state.scope.get("type") === "inline") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      if (this.parseOptions.interpret) {
        const tag = getNode(state.root, state.scope.get("nodePath")) as InlineNode;
        const current = getNode(
          state.root,
          state.scope.parent.get("nodePath"),
        ) as LineNode | GroupNode;
        current.data = this.interpretInline(tag, state, current.data);
      }
      state.scope = state.scope.parent;
    }
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "group") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      const group = getNode(
        state.root,
        state.scope.get("nodePath"),
      ) as GroupNode;
      group.position.end = clone(cursor.point);
      if (this.parseOptions.interpret) {
        const buffer = group.children[group.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          group.data = this.interpretLiteral(buffer, state, group.data);
        }
      }
      state.scope = state.scope.parent;
    } else {
      const current = getNode(state.root, state.scope.get("nodePath")) as
        | LineNode
        | GroupNode;
      const error: ErrorNode = {
        type: "error",
        value,
        position: { start, end: clone(cursor.point) },
      };
      if (this.parseOptions.interpret) {
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          current.data = this.interpretLiteral(buffer, state, current.data);
        }
        current.data = this.interpretLiteral(error, state, current.data);
      }
      current.children.push(error);
      state.errors.push({
        message: 'Unexpected "}"',
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readEscapeStart(cursor: Cursor, state: ParseState): void {
    let start = clone(cursor.point);
    let escape = "";
    if (state.partial) {
      start = state.partial.start;
      escape = state.partial.value;
      state.partial = undefined;
    }
    escape += cursor.consumeWhile("|");
    if (cursor.done()) {
      state.partial = {
        type: "escape",
        start,
        value: escape,
      };
      return;
    }
    if (state.scope.get("type") === "inline") {
      state.escape = escape;
      const group: GroupNode = cloneDeep(initialGroup);
      group.position.start = clone(start);
      group.position.end = clone(start);
      group.children.push({
        type: "text",
        value: "",
        position: { start: clone(cursor.point), end: clone(cursor.point) },
      });
      group.escape = true;
      if (this.parseOptions.interpret) {
        group.data = cloneDeep(this.initial);
      }
      const tag = getNode(state.root, state.scope.get("nodePath")) as InlineNode;
      tag.children.push(group);
      state.scope = state.scope.childScope(({ nodePath }) => ({
        type: "group",
        nodePath: nodePath.concat(tag.children.length - 1),
        tagPath: undefined,
        begin: false,
      }));
    } else {
      const current = getNode(state.root, state.scope.get("nodePath")) as
        | LineNode
        | GroupNode;
      const error: ErrorNode = {
        type: "error",
        value: escape,
        position: { start, end: clone(cursor.point) },
      };
      if (this.parseOptions.interpret) {
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          current.data = this.interpretLiteral(buffer, state, current.data);
        }
        current.data = this.interpretLiteral(error, state, current.data);
      }
      current.children.push(error);
      state.errors.push({
        message: `Unexpected "${escape}"`,
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readEscape(cursor: Cursor, state: ParseState): void {
    if (state.scope.get("type") !== "group") {
      throw new Error("In escape mode but not in group");
    } else if (state.scope.parent == null) {
      throw new Error("Invalid scope");
    }
    const group = getNode(state.root, state.scope.get("nodePath")) as GroupNode;
    const buffer = group.children[group.children.length - 1];
    if (!buffer || buffer.type !== "text") {
      throw new Error("Buffer not set to text in escape mode");
    }
    let escape1 = "";
    if (state.partial) {
      escape1 = state.partial.value;
      state.partial = undefined;
    }
    while (!cursor.done()) {
      escape1 += cursor.consumeWhile("|");
      if (cursor.done()) {
        state.partial = {
          type: "escape",
          // NOTE: unused but included for typechecking
          start: clone(cursor.point),
          value: escape1,
        };
        break;
      }
      if (escape1.length >= state.escape.length) {
        state.escape = "";
        group.position.end = clone(cursor.point);
        if (this.parseOptions.interpret) {
          group.data = this.interpretLiteral(buffer, state, group.data);
        }
        state.scope = state.scope.parent;
        break;
      } else {
        buffer.value += escape1;
      }
      buffer.value += cursor.consumeUntil("|");
      buffer.position.end = clone(cursor.point);
      escape1 = "";
    }
  }

  protected readNewline(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    let value = cursor.next();
    if (value === "\r" && cursor.peek() === "\n") {
      value += cursor.next();
    }
    let lineName: string | undefined;
    let tagPath: number[] | undefined;
    while (state.scope.get("type") !== "block") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      const current = getNode(state.root, state.scope.get("nodePath"));
      switch (current.type) {
        case "group": {
          if (this.parseOptions.interpret) {
            const buffer = current.children[current.children.length - 1];
            if (buffer != null && buffer.type === "text") {
              current.data = this.interpretLiteral(buffer, state, current.data);
            }
          }
          current.position.end = clone(cursor.point);
          state.scope = state.scope.parent;
          break;
        }
        case "inline": {
          if (this.parseOptions.interpret) {
            const parent = getNode(
              state.root,
              state.scope.parent.get("nodePath"),
            ) as GroupNode | LineNode;
            parent.data = this.interpretInline(current, state, parent.data);
          }
          state.scope = state.scope.parent;
          break;
        }
        case "line": {
          lineName = state.scope.get("name");
          tagPath = state.scope.get("tagPath");
          if (this.parseOptions.interpret) {
            const buffer = current.children[current.children.length - 1];
            if (buffer != null && buffer.type === "text") {
              current.data = this.interpretLiteral(buffer, state, current.data);
            }
          }
          const newline: NewlineNode = {
            type: "newline",
            value,
            position: { start, end: clone(cursor.point) },
          };
          current.children.push(newline);
          if (this.parseOptions.interpret) {
            current.data = this.interpretLiteral(newline, state, current.data);
          }
          current.position.end = clone(cursor.point);
          state.scope = state.scope.parent;
          break;
        }
      }
    }
    if (this.parseOptions.interpret) {
      const lineRule: Rule | undefined =
        lineName != null
          ? this.getRule(lineName, state.scope.get("rulePath"))
          : undefined;
      let revisionData: Record<string, any> | undefined;
      while (state.scope.parent != null) {
        const parent = getNode(
          state.root,
          state.scope.parent.get("nodePath"),
        ) as LineNode | RootNode;
        const current = getNode(
          state.root,
          state.scope.get("nodePath"),
        ) as LineNode;
        if (!state.scope.get("name")) {
          this.updateData(state, current.data);
          state.scope = state.scope.parent;
          if (lineRule && lineRule.type === "revision") {
            revisionData = current.data;
          } else {
            let scope: Scope<ParseScopeData> | undefined = state.scope;
            let rule: Rule = this.defaultRule;
            while (scope != null) {
              const name = scope.get("name");
              if (name) {
                const rule1 = this.getRule(name, scope.get("rulePath"));
                rule = rule1 || rule;
                if (rule1) {
                  break;
                }
              }
              scope = scope.parent;
            }
            parent.data = this.join(rule, parent.data, current.data);
          }
        } else if (state.scope.get("begin")) {
          if (lineRule != null && lineRule.type === "end") {
            current.data = this.interpretBlock(current, state);
            this.updateData(state, current.data);
            // TODO: defer merging with parent in case next line is revision?
            state.scope = state.scope.parent;
            parent.data = this.interpretLine(
              { ...current, wrapped: true },
              state,
              parent.data,
            );
          }
          break;
        } else if (lineRule && lineRule.type === "end") {
          current.data = this.interpretBlock(current, state);
          this.updateData(state, current.data);
          state.scope = state.scope.parent;
          parent.data = this.interpretLine(
            { ...current, wrapped: true },
            state,
            parent.data,
          );
        } else {
          const blockName = state.scope.get("name");
          const blockRule = blockName
            ? this.getRule(blockName, state.scope.get("rulePath"))
            : undefined;
          if (blockRule != null) {
            state.scope.update("consumeResult", (consumeResult) =>
              blockRule.consume(lineRule, consumeResult),
            );
          }
          if (state.scope.get("consumeResult")) {
            break;
          } else {
            current.data = this.interpretBlock(current, state);
            if (lineRule && lineRule.type === "revision") {
              revisionData = current.data;
              state.scope = state.scope.parent;
            } else {
              this.updateData(state, current.data);
              state.scope = state.scope.parent;
              // TODO: update scope data
              parent.data = this.interpretLine(
                { ...current, wrapped: true },
                state,
                parent.data,
              );
            }
          }
        }
      }
      const line = state.root.children[state.root.children.length - 1];
      state.scope = state.scope.childScope(({ name, rulePath }) => ({
        type: "block",
        nodePath: [state.root.children.length - 1],
        rulePath: name ? rulePath.concat(name) : rulePath,
        tagPath,
        data: undefined,
        name: lineName,
        begin: false,
        revisionData,
      }));
      if (lineRule && lineRule.type === "begin") {
        const blockName = this.getBlockName(state);
        if (blockName != null) {
          state.scope.update(({ name, rulePath }) => ({
            name: blockName,
            rulePath: name ? rulePath.concat(name) : rulePath,
            begin: true,
          }));
        }
        line.data = cloneDeep(this.initial);
      } else {
        line.data = this.interpretLine(line, state);
      }
      const name = state.scope.get("name");
      if (name != null) {
        const blockRule = this.getRule(name, state.scope.get("rulePath"));
        if (blockRule) {
          if (
            blockRule.type === "main" &&
            state.truncate == null &&
            (state.scope.parent as Scope<ParseScopeData>).parent == null
          ) {
            state.truncate = mapValues(blockRule.outputs, (b) => b.truncate);
            state.scope.set("main", true);
            state.root.data = mapValues(state.root.data, (value, key) => {
              if (
                ["beforeMain", "aroundMain"].includes(
                  (state.truncate as any)[key],
                )
              ) {
                return cloneDeep(this.initial[key]);
              }
              return value;
            });
          }
          state.scope.set(
            "data",
            mapValues(this.initial, () => {
              let data: any;
              if (blockRule.dataType != null) {
                if (blockRule.dataType === "array") {
                  data = [];
                } else if (blockRule.dataType === "object") {
                  data = {};
                } else {
                  throw new Error(
                    `Unexpected dataType on rule "${blockRule.name}" (${
                      blockRule.dataType
                    })`,
                  );
                }
                data.__type__ = blockRule.dataType;
              }
              return data;
            }),
          );
        }
      }
    }
    state.lineStarted = false;
  }

  protected readText(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    const value = cursor.next();
    const end = clone(cursor.point);
    if (state.scope.get("type") === "inline") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      if (this.parseOptions.interpret) {
        const tag = getNode(state.root, state.scope.get("nodePath")) as InlineNode;
        const current = getNode(
          state.root,
          state.scope.parent.get("nodePath"),
        ) as GroupNode | LineNode;
        current.data = this.interpretInline(tag, state, current.data);
      }
      state.scope = state.scope.parent;
    }
    const current = getNode(state.root, state.scope.get("nodePath")) as
      | LineNode
      | GroupNode;
    let buffer = current.children[current.children.length - 1];
    if (buffer == null || buffer.type !== "text") {
      buffer = {
        type: "text",
        value,
        position: {
          start,
          end,
        },
      };
      current.children.push(buffer);
    } else {
      buffer.value += value;
      buffer.position.end = end;
    }
  }

  defaultCompleteRuleOptions = {
    path: [],
    isRoot: false,
  };
  protected completeRule(partialRule: PartialRule, options?): Rule {
    const { path, isRoot } = Object.assign(
      {},
      this.defaultCompleteRuleOptions,
      options,
    );
    let rule = this.defaultRule;
    rule =
      partialRule.name != null
        ? this.getRule(partialRule.name, path) || this.defaultRule
        : this.defaultRule;
    rule = isRoot ? this.rootRule : rule;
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
        return this.completeRule(childRule, {
          ...options,
          path: partialRule.name != null ? [...path, partialRule.name] : path,
        });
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

  protected join(rule: Rule, data, data1) {
    return mapValues(data, (output, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, data[key], data1[key]);
    });
  }

  protected getBlockName(state: ParseState): string | undefined {
    const tagPath = state.scope.get("tagPath");
    if (!tagPath) {
      return;
    }
    const tag = getNode(state.root, tagPath) as InlineNode;
    const line = getNode(state.root, state.scope.get("nodePath")) as LineNode;
    if (line.type !== "line") {
      throw new Error("Called getBlockName with invalid current node");
    }
    return (
      (tag.children.length && tag.children[0].data.text.trim()) ||
      line.data.text.trim()
    );
  }

  protected updateData(state: ParseState, data: Record<string, any>): void {
    if (state.scope.parent == null) {
      throw new Error("Can't update data of root scope");
    }
    const name = state.scope.get("name");
    const rule = name
      ? this.getRule(name, state.scope.get("rulePath"))
      : undefined;
    if (rule) {
      if (rule.type === "end") {
        return;
      } else if (rule.dataType != null) {
        data = state.scope.get("data") || data;
      }
    }
    state.scope.parent.update("data", (parentData) =>
      mapValues(parentData, (output, key) => {
        if (Array.isArray(output)) {
          const pair = name ? [data[key], name] : [data[key]];
          const output1: any = [...output, pair];
          output1.__type__ = (output as any).__type__;
          return output1;
        } else if (output == null || name == null) {
          return output;
        }
        return {
          ...output,
          [name]: data[key],
        };
      }),
    );
  }

  // TODO: dry this up
  protected interpretBlock(
    node: LineNode | RootNode,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    const name = state.scope.get("name");
    let rule: Rule = this.defaultRule;
    if (name) {
      rule = this.getRule(name, state.scope.get("rulePath")) || rule;
    } else if (!state.scope.parent) {
      rule = this.rootRule;
    }
    if (rule.type === "revision") {
      const revisionData =
        state.scope.get("revisionData") || cloneDeep(this.initial);
      node.data = this.join(rule, revisionData, node.data);
    }
    const data1 = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.block.call(rule, node, state);
    });
    return this.join(rule, data, data1);
  }

  protected interpretLine(
    node: LineNode,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    let scope: Scope<ParseScopeData> | undefined = state.scope;
    let rule: Rule = this.defaultRule;
    while (scope != null) {
      const name = scope.get("name");
      if (name) {
        const rule1 = this.getRule(name, scope.get("rulePath"));
        rule = rule1 || rule;
        if (rule1) {
          break;
        }
      }
      scope = scope.parent;
    }
    let data1 = mapValues(this.initial, (value, key) => {
      const builder = rule.outputs[key];
      return builder.line.call(rule, node, state);
    });
    if (
      state.truncate != null &&
      !state.scope.get("main") &&
      state.scope.parent != null
    ) {
      data1 = mapValues(data1, (value, key) => {
        if (
          ["aroundMain", "afterMain"].includes((state.truncate as any)[key])
        ) {
          return cloneDeep(this.initial[key]);
        }
        return value;
      });
    }
    return this.join(rule, data, data1);
  }

  protected interpretInline(
    node: InlineNode,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    const name = state.scope.get("name");
    let rule: Rule = this.defaultRule;
    if (name) {
      rule = this.getRule(name, state.scope.get("rulePath")) || rule;
    }
    const data1 = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.tag.call(rule, node, state);
    });
    state.lineTaggable = false;
    return this.join(rule, data, data1);
  }

  protected interpretLiteral(
    node: LiteralNode,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    let scope: Scope<ParseScopeData> | undefined = state.scope;
    let rule: Rule = this.defaultRule;
    while (scope != null) {
      const name = scope.get("name");
      if (name) {
        const rule1 = this.getRule(name, scope.get("rulePath"));
        rule = rule1 || rule;
        if (rule1) {
          break;
        }
      }
      scope = scope.parent;
    }
    const data1 = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.text.call(rule, node, state);
    });
    state.lineTaggable = state.lineTaggable && !node.value.trim();
    return this.join(rule, data, data1);
  }
}

const interpreter = new Interpreter();

export function parse(
  input: string,
  state?: ParseState,
  options?: Partial<ParseOptions>,
): ParseState {
  return interpreter.parse(input, state, options);
}

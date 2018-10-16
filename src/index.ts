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
  TagNode,
} from "./syntax-tree";
import Scope from "./scope";
import Cursor from "./cursor";
import Lexer from "./lexer";
import parse from "./parse";
export * from "./syntax-tree";
export { Cursor, Lexer, parse, Scope };
const initialPoint: Point = { offset: 0, line: 1, column: 1 };

const initialGroup: GroupNode = {
  type: "group",
  children: [],
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialLine: LineNode = {
  type: "line",
  children: [],
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialRoot: RootNode = {
  type: "root",
  children: [],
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

export type TruncateStrategy = "beforeMain" | "afterMain" | "aroundMain";

export interface GroupContents {
  position: Position;
  data: Record<string, any>;
  // TODO:
  // open: BoundaryNode;
  // close?: BoundaryNode;
}

export interface InlineContents {
  position: Position;
  children: GroupContents[];
  // TODO: make this required
  tag?: TagNode;
  name: string;
}

export interface LineContents {
  position: Position;
  data: Record<string, any>;
  wrapped: boolean;
  inline?: InlineContents;
  tag?: TagNode;
  name?: string;
}

export interface BlockContents {
  position: Position;
  data: Record<string, any>;
  inline?: InlineContents;
  line?: LineContents;
  tag?: TagNode;
  name?: string;
}

export interface OutputBuilder<T, U> {
  truncate?: TruncateStrategy;
  // TODO: rename to literal?
  text(this: Rule, node: LiteralNode, state: ParseState): U;
  // TODO: rename to inline
  tag(this: Rule, node: InlineContents, state: ParseState): U;
  line(this: Rule, node: LineContents, state: ParseState): U;
  block(this: Rule, node: BlockContents, state: ParseState): U;
  join(this: Rule, output1: T, output2: U): T;
}

// TODO: stop using rule types?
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

export interface ScopeData {
  // parsing
  type: string;
  nodePath: number[];
  // interpreting
  name?: string;
  tagPath?: number[];
  rulePath: string[];
  output: Record<string, any> | GroupContents[];
  data?: Record<string, any>;
  revisionData?: Record<string, any>;
  consumeResult?: any;
  inline?: InlineContents;
  line?: LineContents;
  begin: boolean;
  main: boolean;
}

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseState {
  // parsing
  start: Point;
  root: RootNode;
  scope: Scope<ScopeData>;
  errors: ParseError[];
  escape: string;
  lineStarted: boolean;
  partial?: PartialParse;
  // interpreting
  lineTaggable: boolean;
  truncate?: Record<string, TruncateStrategy | undefined>;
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
      output: {},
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
      state.scope.set("output", cloneDeep(this.initial));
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
                state.scope.update("output", (output) =>
                  this.interpretLiteral(buffer, state, output),
                );
              }
              const contents: GroupContents = {
                position: current.position,
                data: state.scope.get("output"),
              };
              state.scope.parent.update("output", (output) =>
                output.concat(contents),
              );
              break;
            }
            case "inline": {
              const contents: InlineContents = {
                position: current.position,
                children: state.scope.get("output") as GroupContents[],
                name: state.scope.get("name") as string,
              };
              state.scope.parent.update("output", (output) =>
                this.interpretInline(contents, state, output),
              );
              break;
            }
            case "line": {
              const buffer = current.children[current.children.length - 1];
              if (buffer != null && buffer.type === "text") {
                state.scope.update("output", (output) =>
                  this.interpretLiteral(buffer, state, output),
                );
              }
              const contents: LineContents = {
                position: current.position,
                data: state.scope.get("output"),
                name: state.scope.get("name"),
                inline: state.scope.get("inline"),
                wrapped: false,
              };
              state.scope.parent.update("output", (output) =>
                this.interpretLine(contents, state, output),
              );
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
          const output = state.scope.get("output");
          this.updateData(state, output);
          if (!state.scope.get("name")) {
            let scope: Scope<ScopeData> | undefined = state.scope;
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
            state.scope.parent.update("output", (output1) =>
              this.join(rule, output1, output),
            );
            state.scope = state.scope.parent;
          } else {
            const contents: BlockContents = {
              // TODO: more accurate position data please
              position: current.position,
              data: output,
              inline: state.scope.get("inline"),
              line: state.scope.get("line"),
            };
            contents.data = this.interpretBlock(contents, state);
            const contents1: LineContents = {
              ...contents,
              wrapped: true,
            };
            state.scope = state.scope.parent;
            state.scope.update("output", (output) =>
              this.interpretLine(contents1, state, output),
            );
          }
        }
        const contents: BlockContents = {
          // TODO: more accurate position data please might have to move position info into scope :p
          position: {
            start: clone(this.initial),
            end: clone(this.initial),
          },
          data: state.scope.get("output"),
        };
        state.scope.set("output", this.interpretBlock(contents, state));
      }
      state.root.position.end = clone(cursor.point);
    }
    return state;
  }

  // TODO: pass state into interpret
  public interpret(text: string): Record<string, any> {
    const state = this.parse(text, undefined, { interpret: true });
    return state.scope.get("output");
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
      output: cloneDeep(this.initial),
      name: undefined,
      inline: undefined,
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
          const current = getNode(
            state.root,
            state.scope.get("nodePath"),
          ) as InlineNode;
          const contents: InlineContents = {
            position: current.position,
            children: state.scope.get("output") as GroupContents[],
            name: state.scope.get("name") as string,
          };
          state.scope.parent.update("output", (output) =>
            this.interpretInline(contents, state, output),
          );
        }
        state.scope = state.scope.parent;
      } else if (this.parseOptions.interpret) {
        const current = getNode(state.root, state.scope.get("nodePath")) as
          | LineNode
          | GroupNode;
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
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
    const tag: TagNode = {
      type: "tag",
      value: "\\" + name,
      name,
      position: {
        start,
        end,
      },
    };
    const inline: InlineNode = {
      type: "inline",
      position: { start, end },
      tag,
      children: [],
    };
    if (escape) {
      inline.escape = true;
    }
    const current = getNode(state.root, state.scope.get("nodePath")) as
      | LineNode
      | GroupNode;
    current.children.push(inline);
    if (this.parseOptions.interpret && state.lineTaggable) {
      state.scope.set(
        "tagPath",
        state.scope.get("nodePath").concat(current.children.length - 1),
      );
      state.scope.set("name", name);
    }
    state.scope = state.scope.childScope(
      ({ name: name1, nodePath, rulePath }) => ({
        type: "inline",
        nodePath: nodePath.concat(current.children.length - 1),
        rulePath: name1 ? rulePath.concat(name1) : rulePath,
        output: [],
        name,
        tagPath: undefined,
        begin: false,
      }),
    );
  }

  protected readGroupStart(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "inline") {
      const group: GroupNode = cloneDeep(initialGroup);
      group.position.start = clone(start);
      group.position.end = clone(cursor.point);
      const tag = getNode(
        state.root,
        state.scope.get("nodePath"),
      ) as InlineNode;
      tag.children.push(group);
      state.scope = state.scope.childScope(({ nodePath }) => ({
        type: "group",
        nodePath: nodePath.concat(tag.children.length - 1),
        tagPath: undefined,
        output: cloneDeep(this.initial),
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
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
        }
        state.scope.update("output", (output) =>
          this.interpretLiteral(error, state, output),
        );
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
        const current = getNode(
          state.root,
          state.scope.get("nodePath"),
        ) as InlineNode;
        const contents: InlineContents = {
          position: current.position,
          children: state.scope.get("output") as GroupContents[],
          name: state.scope.get("name") as string,
        };
        state.scope.parent.update("output", (output) =>
          this.interpretInline(contents, state, output),
        );
      }
      state.scope = state.scope.parent;
    }
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "group") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      const current = getNode(
        state.root,
        state.scope.get("nodePath"),
      ) as GroupNode;
      current.position.end = clone(cursor.point);
      if (this.parseOptions.interpret) {
        const buffer = current.children[current.children.length - 1];
        if (buffer != null && buffer.type === "text") {
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
        }
        const contents: GroupContents = {
          position: current.position,
          data: state.scope.get("output"),
        };
        state.scope.parent.update("output", (output) =>
          output.concat(contents),
        );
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
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
        }
        state.scope.update("output", (output) =>
          this.interpretLiteral(error, state, output),
        );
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
      const tag = getNode(
        state.root,
        state.scope.get("nodePath"),
      ) as InlineNode;
      tag.children.push(group);
      state.scope = state.scope.childScope(({ nodePath }) => ({
        type: "group",
        nodePath: nodePath.concat(tag.children.length - 1),
        tagPath: undefined,
        output: cloneDeep(this.initial),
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
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
        }
        state.scope.update("output", (output) =>
          this.interpretLiteral(error, state, output),
        );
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
        if (this.parseOptions.interpret) {
          state.scope.update("output", (output) =>
            this.interpretLiteral(buffer, state, output),
          );
          const contents: GroupContents = {
            position: group.position,
            data: state.scope.get("output"),
          };
          state.scope.parent.update("output", (output) =>
            output.concat(contents),
          );
        }
        group.position.end = clone(cursor.point);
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
    let lineData: Record<string, any> | undefined;
    let tagPath: number[] | undefined;
    let inlineContents: InlineContents | undefined;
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
              state.scope.update("output", (output) =>
                this.interpretLiteral(buffer, state, output),
              );
            }
          }
          current.position.end = clone(cursor.point);
          const contents: GroupContents = {
            position: current.position,
            data: state.scope.get("output"),
          };
          state.scope.parent.update("output", (output) =>
            output.concat(contents),
          );
          state.scope = state.scope.parent;
          break;
        }
        case "inline": {
          if (this.parseOptions.interpret) {
            const contents: InlineContents = {
              position: current.position,
              children: state.scope.get("output") as GroupContents[],
              name: state.scope.get("name") as string,
            };
            state.scope.parent.update("output", (output) =>
              this.interpretInline(contents, state, output),
            );
          }
          state.scope = state.scope.parent;
          break;
        }
        case "line": {
          lineName = state.scope.get("name");
          tagPath = state.scope.get("tagPath");
          inlineContents = state.scope.get("inline");
          if (this.parseOptions.interpret) {
            const buffer = current.children[current.children.length - 1];
            if (buffer != null && buffer.type === "text") {
              state.scope.update("output", (output) =>
                this.interpretLiteral(buffer, state, output),
              );
            }
          }
          const newline: NewlineNode = {
            type: "newline",
            value,
            position: { start, end: clone(cursor.point) },
          };
          current.children.push(newline);
          if (this.parseOptions.interpret) {
            state.scope.update("output", (output) =>
              this.interpretLiteral(newline, state, output),
            );
            lineData = state.scope.get("output");
          }
          current.position.end = clone(cursor.point);
          state.scope = state.scope.parent;
          break;
        }
      }
    }
    if (this.parseOptions.interpret) {
      if (!lineData) {
        throw new Error("Line data undefined");
      }
      const lineRule: Rule | undefined =
        lineName != null
          ? this.getRule(lineName, state.scope.get("rulePath"))
          : undefined;
      let revisionData: Record<string, any> | undefined;
      while (state.scope.parent != null) {
        const current = getNode(
          state.root,
          state.scope.get("nodePath"),
        ) as LineNode;
        if (!state.scope.get("name")) {
          const output = state.scope.get("output");
          this.updateData(state, output);
          if (lineRule && lineRule.type === "revision") {
            revisionData = state.scope.get("output") as Record<string, any>;
          } else {
            let scope: Scope<ScopeData> | undefined = state.scope;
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
            state.scope.parent.update("output", (output1) =>
              this.join(rule, output1, output),
            );
          }
          state.scope = state.scope.parent;
        } else if (state.scope.get("begin")) {
          if (lineRule != null && lineRule.type === "end") {
            const output = state.scope.get("output");
            const contents: BlockContents = {
              // TODO: more accurate position data please
              position: current.position,
              data: output,
              inline: state.scope.get("inline"),
            };
            contents.data = this.interpretBlock(contents, state);
            const contents1: LineContents = {
              ...contents,
              wrapped: true,
            };
            // TODO: defer merging with parent in case line after next line is a revision of previous line?
            this.updateData(state, output);
            state.scope = state.scope.parent;
            state.scope.update("output", (output) =>
              this.interpretLine(contents1, state, output),
            );
          }
          break;
        } else if (lineRule && lineRule.type === "end") {
          const contents: BlockContents = {
            // TODO: more accurate position data please
            position: current.position,
            data: state.scope.get("output"),
            inline: state.scope.get("inline"),
            line: state.scope.get("line"),
          };
          contents.data = this.interpretBlock(contents, state);
          this.updateData(state, contents.data);
          const contents1: LineContents = {
            ...contents,
            wrapped: true,
          };
          state.scope = state.scope.parent;
          state.scope.update("output", (output) =>
            this.interpretLine(contents1, state, output),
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
            const contents: BlockContents = {
              // TODO: more accurate position data please
              position: current.position,
              data: state.scope.get("output"),
              inline: state.scope.get("inline"),
              line: state.scope.get("line"),
            };
            contents.data = this.interpretBlock(contents, state);
            if (lineRule && lineRule.type === "revision") {
              revisionData = contents.data;
              state.scope = state.scope.parent;
            } else {
              this.updateData(state, contents.data);
              const contents1: LineContents = {
                ...contents,
                wrapped: true,
              };
              state.scope = state.scope.parent;
              state.scope.update("output", (output) =>
                this.interpretLine(contents1, state, output),
              );
            }
          }
        }
      }
      const line = state.root.children[state.root.children.length - 1];
      const lineContents: LineContents = {
        position: line.position,
        data: lineData,
        name: lineName,
        inline: inlineContents,
        wrapped: false,
      };
      state.scope = state.scope.childScope(({ name, rulePath }) => ({
        type: "block",
        nodePath: [state.root.children.length - 1],
        rulePath: name ? rulePath.concat(name) : rulePath,
        tagPath,
        output: cloneDeep(this.initial),
        data: undefined,
        name: lineName,
        inline: inlineContents,
        line: lineContents,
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
      } else {
        state.scope.set("output", this.interpretLine(lineContents, state));
      }
      const name = state.scope.get("name");
      if (name != null) {
        const blockRule = this.getRule(name, state.scope.get("rulePath"));
        if (blockRule) {
          if (
            blockRule.type === "main" &&
            state.truncate == null &&
            // NOTE: condition added for typechecking but it will be true b/c we set state.scope to a childScope above
            state.scope.parent &&
            state.scope.parent.parent == null
          ) {
            state.truncate = mapValues(blockRule.outputs, (b) => b.truncate);
            state.scope.set("main", true);
            state.scope.parent.update("output", (output) =>
              mapValues(output, (value, key) => {
                if (
                  ["beforeMain", "aroundMain"].includes(
                    (state.truncate as any)[key],
                  )
                ) {
                  return cloneDeep(this.initial[key]);
                }
                return value;
              }),
            );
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
        const current = getNode(
          state.root,
          state.scope.get("nodePath"),
        ) as InlineNode;
        const contents: InlineContents = {
          position: current.position,
          children: state.scope.get("output") as GroupContents[],
          name: state.scope.get("name") as string,
        };
        state.scope.parent.update("output", (output) =>
          this.interpretInline(contents, state, output),
        );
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
    const inline = state.scope.get("inline");
    if (inline && inline.children[0]) {
      const name = inline.children[0].data.text.trim();
      if (name) {
        return name;
      }
    }
    const line = state.scope.get("line");
    if (line) {
      const name = line.data.text.trim();
      if (name) {
        return name;
      }
    }
    return state.scope.get("name");
  }

  protected updateData(state: ParseState, data: Record<string, any>): void {
    if (state.scope.parent == null) {
      throw new Error("Can't update data from root scope");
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
    contents: BlockContents,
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
      contents.data = this.join(rule, revisionData, contents.data);
    }
    const data1 = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.block.call(rule, contents, state);
    });
    return this.join(rule, data, data1);
  }

  protected interpretLine(
    contents: LineContents,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    let scope: Scope<ScopeData> | undefined = state.scope;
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
      return builder.line.call(rule, contents, state);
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
    contents: InlineContents,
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
      return builder.tag.call(rule, contents, state);
    });
    if (state.lineTaggable) {
      if (!state.scope.parent) {
        throw new Error("Invalid scope");
      }
      state.scope.parent.set("inline", contents);
    }
    state.lineTaggable = false;
    return this.join(rule, data, data1);
  }

  protected interpretLiteral(
    node: LiteralNode,
    state: ParseState,
    data: Record<string, any> = cloneDeep(this.initial),
  ): Record<string, any> {
    let scope: Scope<ScopeData> | undefined = state.scope;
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

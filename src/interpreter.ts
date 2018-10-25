import clone from "lodash/clone";
import cloneDeepWith from "lodash/cloneDeepWith";
import mapValues from "lodash/mapValues";
import merge from "lodash/merge";
import omit from "lodash/omit";

import Lexer, { LexerState } from "./lexer";
import {
  BoundaryNode,
  ErrorNode,
  LiteralNode,
  Position,
  TagNode,
  TextNode,
} from "./syntax-tree";

export interface GroupScope {
  type: "group";
  contents: Record<string, any>;
  position: Position;
  path: string[];
  name: string;
  open: BoundaryNode;
  close?: BoundaryNode;
}

export interface GroupData {
  contents: Record<string, any>;
  position: Position;
  open: BoundaryNode;
  close?: BoundaryNode;
}

export interface InlineScope {
  type: "inline";
  contents: GroupData[];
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
  name?: string;
  tag?: TagNode;
  inline?: InlineScope;
  buffer?: TextNode | ErrorNode;
  taggable: boolean;
}

export interface BlockScope {
  type: "block";
  contents: Record<string, any>;
  position: Position;
  path: string[];
  name: string;
  tag: TagNode;
  inline: InlineScope;
  line: LineScope;
  buffer?: Record<string, any>;
  data?: Record<string, any>;
  consumeResult?: any;
  begin: boolean;
}

type TruncateStrategy = "beforeMain" | "afterMain" | "aroundMain";

export interface RootScope {
  type: "root";
  contents: Record<string, any>;
  position: Position;
  path: [];
  buffer?: Record<string, any>;
  data: Record<string, any>;
  truncate?: Record<string, TruncateStrategy | undefined>;
}

export type Scope =
  | GroupScope
  | InlineScope
  | LineScope
  | BlockScope
  | RootScope;

export interface OutputBuilder<T, U> {
  literal(this: Rule, node: LiteralNode, scope: GroupScope | LineScope): U;
  inline(this: Rule, scope: InlineScope, parent: GroupScope | LineScope): U;
  line(this: Rule, scope: LineScope | BlockScope, parent: BlockScope): U;
  block(this: Rule, scope: BlockScope, parent: BlockScope): U;
  // TODO: move this
  join(this: Rule, output1: T, output2: U): T;
  // TODO: move this
  truncate?: TruncateStrategy;
}

// TODO: stop using rule types?
type RuleType = "default" | "revision" | "begin" | "end" | "main";

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  type?: RuleType;
  dataType?: "object" | "array";
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any, any>>>;
  childRules?: PartialRule[];
  consume?(this: Rule, name: string | undefined, prev: any): any;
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
  consume(name: string | undefined, prev: any): any;
}

export interface ParseError {
  message: string;
  position: Position;
}

export interface InterpretPartialOptions {
  endOfInput: boolean;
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
  literal: () => undefined,
  inline: () => undefined,
  line: () => undefined,
  block: () => undefined,
  join: () => undefined,
};

const textBuilder: OutputBuilder<string, string> = {
  truncate: "aroundMain",
  literal(node) {
    if (node.type !== "text") {
      return "";
    }
    return node.value;
  },
  inline(node) {
    if (node.contents.length === 0) {
      return "";
    }
    return node.contents[node.contents.length - 1].contents.text.trim();
  },
  line(node) {
    const text = node.contents.text.trim();
    return text && text + "\n";
  },
  block(node) {
    return node.contents.text;
  },
  join(a, b) {
    return a + b;
  },
};

interface InterpreterState extends LexerState {
  scopeStack: Scope[];
}

interface CompleteRuleOptions {
  path: string[];
  isRoot: boolean;
}

export default class Interpreter {
  public initial: Record<string, any> = { text: "" };
  public defaultRule: Rule = {
    interpreter: this,
    childRules: [],
    aliases: [],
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

  public interpret(input: string): Record<string, any> {
    const state = this.interpretPartial(input, undefined, { endOfInput: true });
    return state.scopeStack[0].contents;
  }

  public interpretPartial(
    input: string,
    state?: InterpreterState,
    { endOfInput = false }: Partial<InterpretPartialOptions> = {},
  ): InterpreterState {
    let lexer: Lexer;
    let stack: Scope[];
    if (state) {
      const { scopeStack, ...lexerState } = state;
      lexer = new Lexer(input, lexerState, { endOfInput });
      stack = clone(scopeStack);
    } else {
      lexer = new Lexer(input, undefined, { endOfInput });
      const start = lexer.point();
      stack = [
        {
          type: "root",
          contents: clone(this.initial),
          position: { start, end: start },
          path: [],
          data: mapValues(this.initial, () => ({})),
        },
      ];
    }
    for (const node of lexer) {
      let scope: Scope = stack.pop()!;
      if (scope.type === "block" || scope.type === "root") {
        stack.push(scope);
        scope = {
          type: "line",
          contents: clone(this.initial),
          position: {
            start: node.position.start,
            end: node.position.end,
          },
          path: scope.path,
          taggable: true,
        };
      }
      switch (node.type) {
        case "text":
        case "error": {
          // "\\a "
          if (scope.type === "line" && scope.taggable) {
            scope = { ...scope, taggable: !node.value.trim() } as LineScope;
            if (!scope.taggable) {
              scope = this.updateBlockStack(scope, stack);
            }
          } else if (scope.type === "inline") {
            const parent = stack.pop()!;
            scope = this.interpretInline(scope, parent);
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
          if (scope.type === "line" && scope.taggable) {
            scope = this.updateBlockStack(scope, stack, node);
          } else if (scope.type === "inline") {
            const parent = stack.pop()!;
            scope = this.interpretInline(scope, parent);
          }

          stack.push(scope);
          scope = {
            type: "inline",
            contents: [],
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
            const parent = stack.pop()!;
            scope = this.interpretGroup(scope, parent);
          } else if (scope.type !== "inline") {
            throw new Error("Invalid scope");
            // "\\a{\\b{}}"
          } else if (node.value === "}") {
            const parent = stack.pop()!;
            scope = this.interpretInline(scope, parent);
            if (scope.type !== "group") {
              throw new Error("Invalid scope");
            }
            scope = this.closeGroup(scope, node);
            const parent1 = stack.pop()!;
            scope = this.interpretGroup(scope, parent1);
          } else {
            stack.push(scope);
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
          while (stack.length > 1 && scope.type !== "line") {
            switch (scope.type) {
              case "group": {
                const parent = stack.pop()!;
                scope = this.interpretGroup(scope, parent);
                break;
              }
              case "inline": {
                const parent = stack.pop()!;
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

          if (scope.name) {
            const lineRule = this.getRule(scope.name, scope.path);
            const name =
              lineRule && lineRule.type === "begin" && this.getBlockName(scope);
            const blockRule =
              (name && this.getRule(name, scope.path.concat(name))) || lineRule;
            const data =
              blockRule &&
              blockRule.dataType &&
              mapValues(this.initial, () => {
                let data: any;
                if (blockRule.dataType != null) {
                  if (blockRule.dataType === "array") {
                    data = [];
                  } else if (blockRule.dataType === "object") {
                    data = {};
                  } else {
                    throw new Error("Unexpected dataType on rule");
                  }
                  data.__type__ = blockRule.dataType;
                }
                return data;
              });
            stack.push({
              type: "block",
              contents: clone(this.initial),
              position: {
                start: scope.position.start,
                end: scope.position.end,
              },
              path: name ? scope.path.concat(scope.name) : scope.path,
              name: name || scope.name,
              tag: scope.tag!,
              inline: scope.inline!,
              line: scope,
              data,
              begin: !!lineRule && lineRule.type === "begin",
            });
          }
          const parent = stack.pop()!;
          scope = this.interpretLine(scope, parent);
          break;
        }
      }
      stack.push(scope);
    }
    if (endOfInput) {
      let scope = stack.pop()!;
      while (stack.length && scope.type !== "root") {
        const parent = stack.pop()!;
        switch (scope.type) {
          case "group": {
            scope = this.interpretGroup(scope, parent);
            break;
          }
          case "inline": {
            scope = this.interpretInline(scope, parent);
            break;
          }
          // TODO: add block scope?
          case "line": {
            scope = this.interpretLine(scope, parent);
            break;
          }
          case "block": {
            scope = this.interpretBlock(scope, parent);
            break;
          }
        }
      }
      if (scope.type !== "root") {
        throw new Error("Invalid scope");
      }
      scope = this.interpretRoot(scope);
      stack.push(scope);
    }
    return {
      ...lexer.state,
      scopeStack: stack,
    };
  }

  protected getBlockName(line: LineScope): string | undefined {
    if (line.inline && line.inline.contents[0]) {
      const name = line.inline.contents[0].contents.text.trim();
      if (name) {
        return name;
      }
    }
    const name = line.contents.text.trim();
    if (name) {
      return name;
    }
  }

  protected updateBlockStack(
    line: LineScope,
    stack: Scope[],
    tag?: TagNode,
  ): LineScope {
    let scope = stack.pop()!;
    while (stack.length) {
      if (scope.type !== "block") {
        throw new Error("Invalid scope");
      }
      const blockRule =
        this.getRule(scope.name, scope.path) || this.defaultRule;
      const lineRule =
        tag &&
        this.getRule(
          tag.name,
          scope.name ? scope.path.concat(scope.name) : scope.path,
        );
      if (scope.name == null) {
        const parent = stack.pop()!;
        scope = this.interpretBlock(scope, parent);
      } else if (scope.begin) {
        if (lineRule && lineRule.type === "end") {
          const parent = stack.pop()!;
          scope = this.interpretBlock(scope, parent);
        }
        break;
      } else if (lineRule && lineRule.type === "end") {
        const parent = stack.pop()!;
        scope = this.interpretBlock(scope, parent);
      } else {
        scope = {
          ...scope,
          consumeResult: blockRule.consume(
            tag && tag.name,
            scope.consumeResult,
          ),
        };
        if (scope.consumeResult) {
          break;
        }
        const parent = stack.pop()!;
        scope = this.interpretBlock(scope, parent);
      }
    }
    stack.push(scope);
    const path =
      scope.type === "root"
        ? scope.path
        : scope.name
          ? scope.path.concat(scope.name)
          : scope.path;
    line = { ...line, path };
    if (tag) {
      line = { ...line, name: tag.name, tag };
    }
    const buffer = line.buffer;
    if (buffer) {
      line = { ...line, buffer: undefined };
      line = this.interpretLiteral(buffer, line) as LineScope;
    }
    return line;
  }

  protected completeRule(
    partialRule: PartialRule,
    { path = [], isRoot = false }: Partial<CompleteRuleOptions> = {},
  ): Rule {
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

  protected join(
    contents: Record<string, any>,
    contents1: Record<string, any>,
  ): Record<string, any> {
    const rule = this.defaultRule;
    return mapValues(contents, (_, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, contents[key], contents1[key]);
    });
  }

  protected interpretLiteral(
    node: LiteralNode,
    scope: Scope,
  ): GroupScope | LineScope {
    if (scope.type !== "group" && scope.type !== "line") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    return {
      ...scope,
      contents: mapValues(scope.contents, (value, key) => {
        const builder = rule.outputs[key];
        return builder.join.call(
          rule,
          value,
          builder.literal.call(rule, node, scope),
        );
      }),
      position: {
        ...scope.position,
        end: node.position.end,
      },
    };
  }

  protected closeGroup(scope: GroupScope, node: BoundaryNode) {
    return {
      ...scope,
      close: node,
      position: {
        ...scope.position,
        end: node.position.end,
      },
    };
  }

  protected interpretGroup(scope: GroupScope, parent: Scope): InlineScope {
    if (parent.type !== "inline") {
      throw new Error("Invalid scope");
    }
    return {
      ...parent,
      contents: parent.contents.concat({
        contents: scope.contents,
        position: scope.position,
        open: scope.open,
        close: scope.close,
      }),
      position: {
        ...parent.position,
        end: scope.position.end,
      },
    };
  }

  protected interpretInline(
    scope: InlineScope,
    parent: Scope,
  ): GroupScope | LineScope {
    if (parent.type !== "group" && parent.type !== "line") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    const contents = mapValues(parent.contents, (value, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(
        rule,
        value,
        builder.inline.call(rule, scope, parent),
      );
    });
    if (parent.type === "line" && parent.taggable) {
      parent = { ...parent, taggable: false };
    }
    return {
      ...parent,
      contents,
      position: {
        ...parent.position,
        end: scope.position.end,
      },
    };
  }

  protected updateData(
    parent: BlockScope | RootScope,
    data: Record<string, any>,
    name: string | undefined,
  ): BlockScope | RootScope {
    return {
      ...parent,
      data:
        parent.data &&
        mapValues(parent.data, (value, key) => {
          if (Array.isArray(value)) {
            const pair = name ? [data[key], name] : [data[key]];
            const value1: any = [...value, pair];
            value1.__type__ = (value as any).__type__;
            return value1;
          } else if (value == null || name == null) {
            return value;
          }
          return { ...value, [name]: data[key] };
        }),
    } as BlockScope | RootScope;
  }

  protected truncateBefore(
    contents: Record<string, any>,
    truncate: Record<string, TruncateStrategy | undefined>,
  ): Record<string, any> {
    return mapValues(contents, (value, key) => {
      if (truncate[key] === "beforeMain" || truncate[key] === "aroundMain") {
        return this.initial[key];
      }
      return value;
    });
  }

  protected truncateAfter(
    contents: Record<string, any>,
    truncate: Record<string, TruncateStrategy | undefined>,
  ): Record<string, any> {
    return mapValues(contents, (value, key) => {
      if (truncate[key] === "afterMain" || truncate[key] === "aroundMain") {
        return this.initial[key];
      }
      return value;
    });
  }

  protected interpretLine(
    scope: LineScope | BlockScope,
    parent: Scope,
  ): BlockScope | RootScope {
    if (parent.type !== "block" && parent.type !== "root") {
      throw new Error("Invalid scope");
    }
    const lineRule = this.getRule(scope.name, scope.path);
    const rule =
      (scope.type === "line" && this.getRule(scope.name, scope.path)) ||
      (parent.type === "block" && this.getRule(parent.name, parent.path)) ||
      (parent.type === "root" && this.rootRule) ||
      this.defaultRule;
    let buffer = mapValues(this.initial, (value, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, value, builder.line.call(rule, scope));
    });
    if (!lineRule || (lineRule.type !== "begin" && lineRule.type !== "end")) {
      parent = this.updateData(
        parent,
        (scope.type === "block" && scope.data) || buffer,
        scope.name,
      );
    }
    if (
      parent.type === "block" &&
      parent.begin &&
      scope.type === "line" &&
      scope.position.start === parent.position.start
    ) {
      buffer = clone(this.initial);
    } else if (parent.type === "root" && parent.truncate) {
      buffer = this.truncateAfter(buffer, parent.truncate);
    }

    if (parent.type === "root" && !parent.truncate && scope.type === "block") {
      if (lineRule && lineRule.type === "main") {
        const truncate = mapValues(rule.outputs, (b) => b.truncate);
        parent = {
          ...parent,
          truncate,
          contents: this.truncateBefore(parent.contents, truncate),
          buffer: parent.buffer && this.truncateBefore(parent.buffer, truncate),
        };
      }
    }
    return {
      ...parent,
      buffer,
      contents: parent.buffer
        ? this.join(parent.contents, parent.buffer)
        : parent.contents,
      position: {
        ...parent.position,
        end: scope.position.end,
      },
    };
  }

  protected interpretBlock(
    scope: BlockScope,
    parent: Scope,
  ): BlockScope | RootScope {
    if (parent.type !== "block" && parent.type !== "root") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    if (scope.buffer) {
      scope = {
        ...scope,
        buffer: undefined,
        contents: this.join(scope.contents, scope.buffer),
      };
    }
    if (rule.type === "revision" && parent.buffer) {
      scope = {
        ...scope,
        contents: this.join(parent.buffer, scope.contents),
      };
      parent = { ...parent, buffer: undefined };
    }
    scope = {
      ...scope,
      contents: mapValues(this.initial, (value, key) => {
        const builder = rule.outputs[key];
        return builder.join.call(
          rule,
          value,
          builder.block.call(rule, scope, parent),
        );
      }),
    };
    return this.interpretLine(scope, parent);
  }

  protected interpretRoot(scope: RootScope): RootScope {
    const rule = this.rootRule;
    if (scope.buffer) {
      scope = {
        ...scope,
        buffer: undefined,
        contents: this.join(scope.contents, scope.buffer),
      };
    }
    return {
      ...scope,
      contents: mapValues(this.initial, (value, key) => {
        const builder = rule.outputs[key];
        return builder.join.call(
          rule,
          value,
          builder.block.call(rule, scope, scope),
        );
      }),
    };
  }
}

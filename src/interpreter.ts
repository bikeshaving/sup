import { cloneDeep, cloneDeepWith, mapValues, merge, omit } from "lodash";
import { BoundaryNode, LiteralNode, Position, TagNode } from "./syntax-tree";
import Lexer from "./lexer";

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
  taggable: boolean;
  name?: string;
  tag?: TagNode;
  inline?: InlineScope;
  buffer?: LiteralNode;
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
  consumeResult?: any;
  begin: boolean;
}

export type TruncateStrategy = "beforeMain" | "afterMain" | "aroundMain";

export interface RootScope {
  type: "root";
  contents: Record<string, any>;
  position: Position;
  buffer?: Record<string, any>;
  path: [];
  truncate?: Record<string, TruncateStrategy | undefined>;
}

export type Scope =
  | GroupScope
  | InlineScope
  | LineScope
  | BlockScope
  | RootScope;

export interface OutputBuilder<T, U> {
  literal(this: Rule, node: LiteralNode): U;
  inline(this: Rule, content: InlineScope): U;
  line(this: Rule, content: LineScope | BlockScope): U;
  block(this: Rule, content: BlockScope): U;
  // TODO: move join and truncate strategy to their own objects in interpreter
  join(this: Rule, output1: T, output2: U): T;
  truncate?: TruncateStrategy;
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

export interface InterpreterState {
  stack: Scope[];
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
  inline(node) {
    if (node.contents.length === 0) {
      return "";
    }
    return node.contents[node.contents.length - 1].contents.text.trim();
  },
  literal(node) {
    if (node.type !== "text") {
      return "";
    }
    return node.value;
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

interface CompleteRuleOptions {
  path: string[];
  isRoot: boolean;
}

export default class Interpreter {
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
    const lexer = new Lexer(input);
    const start = lexer.point();
    const stack: Scope[] = [
      {
        type: "root",
        contents: cloneDeep(this.initial),
        position: { start, end: start },
        path: [],
      },
    ];
    for (const node of lexer) {
      let scope: Scope = stack.pop()!;
      if (scope.type === "root" || scope.type === "block") {
        stack.push(scope);
        scope = {
          type: "line",
          contents: cloneDeep(this.initial),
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
            scope = {
              ...scope,
              taggable: !node.value.trim(),
            } as LineScope;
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
              contents: cloneDeep(this.initial),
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
            const rule = this.getRule(scope.name, scope.path);
            const name =
              rule && rule.type === "begin" && this.getBlockName(scope);
            stack.push({
              type: "block",
              contents: cloneDeep(this.initial),
              position: {
                start: scope.position.start,
                end: scope.position.end,
              },
              path: name ? scope.path.concat(scope.name) : scope.path,
              name: name || scope.name,
              tag: scope.tag!,
              inline: scope.inline!,
              line: scope,
              begin: !!rule && rule.type === "begin",
            });
          }
          const parent = stack.pop()!;
          scope = this.interpretLine(scope, parent);
          break;
        }
      }
      stack.push(scope);
    }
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
    return scope.contents;
  }

  protected updateBlockStack(line: LineScope, stack: Scope[], tag?: TagNode) {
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

  protected interpretLiteral(
    node: LiteralNode,
    scope: Scope,
  ): LineScope | GroupScope {
    if (scope.type !== "line" && scope.type !== "group") {
      throw new Error("Invalid scope");
    }
    const { name, path, contents } = scope;
    const rule = this.getRule(name, path) || this.defaultRule;
    const contents1 = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.literal.call(rule, node, scope);
    });
    return {
      ...scope,
      contents: this.join(contents, contents1),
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
  ): LineScope | GroupScope {
    if (parent.type !== "line" && parent.type !== "group") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    const contents = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.inline.call(rule, scope);
    });
    if (parent.type === "line" && parent.taggable) {
      parent = { ...parent, taggable: false };
    }
    return {
      ...parent,
      contents: this.join(parent.contents, contents),
      position: {
        ...parent.position,
        end: scope.position.end,
      },
    };
  }

  protected interpretLine(
    scope: LineScope | BlockScope,
    parent: Scope,
  ): RootScope | BlockScope {
    if (parent.type !== "root" && parent.type !== "block") {
      throw new Error("Invalid scope");
    }
    const rule =
      (scope.type === "line" && this.getRule(scope.name, scope.path)) ||
      (parent.type === "root" && this.rootRule) ||
      (parent.type !== "root" && this.getRule(parent.name, parent.path)) ||
      this.defaultRule;
    let buffer = mapValues(this.initial, (value, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, value, builder.line.call(rule, scope));
    });
    if (
      parent.type === "block" &&
      parent.begin &&
      scope.type === "line" &&
      scope.position.start === parent.position.start
    ) {
      buffer = cloneDeep(this.initial);
    } else if (parent.type === "root" && parent.truncate) {
      buffer = this.truncateAfter(buffer, parent.truncate);
    }

    if (parent.type === "root" && !parent.truncate && scope.type === "block") {
      const rule1 = this.getRule(scope.name, scope.path);
      if (rule1 && rule1.type === "main") {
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

  protected truncateBefore(
    contents: Record<string, any>,
    truncate: Record<string, TruncateStrategy | undefined>,
  ) {
    return mapValues(contents, (value, key) => {
      if (truncate[key] === "beforeMain" || truncate[key] === "aroundMain") {
        return cloneDeep(this.initial[key]);
      }
      return value;
    });
  }

  protected truncateAfter(
    contents: Record<string, any>,
    truncate: Record<string, TruncateStrategy | undefined>,
  ) {
    return mapValues(contents, (value, key) => {
      if (truncate[key] === "afterMain" || truncate[key] === "aroundMain") {
        return cloneDeep(this.initial[key]);
      }
      return value;
    });
  }

  protected interpretBlock(
    scope: BlockScope,
    parent: Scope,
  ): RootScope | BlockScope {
    if (parent.type !== "root" && parent.type !== "block") {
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
        return builder.join.call(rule, value, builder.block.call(rule, scope));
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
        return builder.join.call(rule, value, builder.block.call(rule, scope));
      }),
    };
  }

  protected join(contents, contents1) {
    const rule = this.defaultRule;
    return mapValues(contents, (output, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, contents[key], contents1[key]);
    });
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

  // TODO: fix now that old scope class is deprecated
  // protected updateData(
  //   state: InterpreterState,
  //   contents: Record<string, any>,
  // ): void {
  //   if (state.scope.parent == null) {
  //     throw new Error("Can't update contents from root scope");
  //   }
  //   const name = state.scope.get("name");
  //   const rule = name
  //     ? this.getRule(name, state.scope.get("rulePath"))
  //     : undefined;
  //   if (rule) {
  //     if (rule.type === "end") {
  //       return;
  //     } else if (rule.dataType != null) {
  //       contents = state.scope.get("contents") || contents;
  //     }
  //   }
  //   state.scope.parent.update("contents", (parentData) =>
  //     mapValues(parentData, (output, key) => {
  //       if (Array.isArray(output)) {
  //         const pair = name ? [contents[key], name] : [contents[key]];
  //         const output1: any = [...output, pair];
  //         output1.__type__ = (output as any).__type__;
  //         return output1;
  //       } else if (output == null || name == null) {
  //         return output;
  //       }
  //       return {
  //         ...output,
  //         [name]: contents[key],
  //       };
  //     }),
  //   );
  // }
}

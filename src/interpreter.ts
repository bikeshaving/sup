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
  revision: boolean;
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
  revision: boolean;
  collection: any;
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
  inline(this: Rule, scope: InlineScope, parent: GroupScope | LineScope): T;
  line(this: Rule, scope: LineScope | BlockScope, parent: BlockScope): T;
  block(this: Rule, scope: BlockScope): T;
}

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any>>>;
  childRules?: PartialRule[];
  collect?(this: Rule, name: string | undefined, collection: any): any;
  getBlockName?(line: LineScope): string | undefined;
  revise?: boolean;
  endOutput?: boolean;
}

export interface Rule {
  interpreter: Interpreter;
  // TODO: fix types b/c default rule doesn’t have a name
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any>>;
  childRules: Rule[];
  collect(name: string | undefined, collection: any): any;
  getBlockName(line: LineScope): string | undefined;
  revise: boolean;
  endOutput: boolean;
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

const noopBuilder: OutputBuilder<undefined> = {
  literal: () => undefined,
  inline: () => undefined,
  line: () => undefined,
  block: () => undefined,
};

const textBuilder: OutputBuilder<string> = {
  literal(node, parent) {
    if (node.type !== "text") {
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
    aliases: [],
    childRules: [],
    outputs: { text: textBuilder },
    collect: () => undefined,
    getBlockName: () => undefined,
    revise: false,
    endOutput: false,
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
    const scope = state.scopeStack[0];
    if (scope.type !== "root") {
      throw new Error("Invalid scope");
    } else if (state.scopeStack.length > 1) {
      throw new Error("Scope stack length is greater than 1 at end of input");
    }
    return scope.contents;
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
          ended: false,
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
          revision: false,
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
          const rule = this.getRule(scope.name, scope.path);
          let parent: Scope;
          if (scope.name) {
            parent = this.createBlock(scope, rule);
            if (rule && rule.revise) {
              let grandparent = stack.pop()!;
              if (grandparent.type !== "block" && grandparent.type !== "root") {
                throw new Error("Invalid scope");
              }
              if (grandparent.buffer) {
                const buffer = { ...grandparent.buffer, revision: true };
                parent = { ...parent, buffer };
                grandparent = { ...grandparent, buffer: undefined };
              }
              stack.push(grandparent);
            }
          } else {
            parent = stack.pop()!;
          }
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
    return { ...lexer.state, scopeStack: stack };
  }

  protected createBlock(scope: LineScope, rule?: Rule): BlockScope {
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
      revision: false,
      collection: rule && rule.collect(scope.name, undefined),
    };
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
  ): GroupScope | LineScope {
    if (scope.type !== "group" && scope.type !== "line") {
      throw new Error("Invalid scope");
    }
    const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
    return {
      ...scope,
      contents: mapValues(scope.contents, (_, key) => {
        const builder = rule.outputs[key];
        return builder.literal.call(rule, node, scope);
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
      groups: parent.groups.concat(scope),
      position: { start: parent.position.start, end: scope.position.end },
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
    const contents = mapValues(this.initial, (_, key) => {
      const builder = rule.outputs[key];
      return builder.inline.call(rule, scope, parent);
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
      const name = (scope.line && scope.line.name) || scope.name;
      const rule = this.getRule(name, scope.path);
      scope = {
        ...scope,
        collection: rule && rule.collect(tag && tag.name, scope.collection),
      };
      if (scope.collection) {
        break;
      }
      const parent = stack.pop()!;
      scope = this.interpretBlock(scope, parent);
    }
    stack.push(scope);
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

  protected interpretLine(
    scope: LineScope | BlockScope,
    parent: Scope,
  ): BlockScope | RootScope {
    if (parent.type !== "block" && parent.type !== "root") {
      throw new Error("Invalid scope");
    }
    parent = {
      ...parent,
      position: { start: parent.position.start, end: scope.position.end },
    };

    if (
      parent.type === "block" &&
      (parent.collection === "__begin__" || parent.collection === "__end__")
    ) {
      return parent;
    } else if (parent.type === "root" && parent.ended) {
      return parent;
    }

    const buffer = parent.buffer;
    parent = { ...parent, buffer: scope };
    if (!buffer) {
      return parent;
    }

    if (parent.type === "root" && !parent.ended) {
      const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
      parent = { ...parent, ended: rule.endOutput };
    }

    const rule =
      (buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
      (parent.type === "block" && this.getRule(parent.name, parent.path)) ||
      (parent.type === "root" && this.rootRule) ||
      this.defaultRule;

    return {
      ...parent,
      contents: mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.line.call(rule, buffer, parent);
      }),
    };
  }

  protected interpretBlock(
    scope: BlockScope,
    parent: Scope,
  ): BlockScope | RootScope {
    if (parent.type !== "block" && parent.type !== "root") {
      throw new Error("Invalid scope");
    }
    if (scope.buffer) {
      const buffer = scope.buffer;
      scope = { ...scope, buffer: undefined };
      const rule =
        (buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
        (scope.type === "block" && this.getRule(scope.name, scope.path)) ||
        this.defaultRule;
      scope = {
        ...scope,
        contents: mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.line.call(rule, buffer, scope);
        }),
      };
    }

    if (scope.name) {
      const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
      scope = {
        ...scope,
        contents: mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.block.call(rule, scope);
        }),
      };
    }

    return this.interpretLine(scope, parent);
  }

  protected interpretRoot(scope: RootScope): RootScope {
    if (scope.buffer) {
      const buffer = scope.buffer;
      scope = { ...scope, buffer: undefined };
      const rule =
        (buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
        this.rootRule;
      scope = {
        ...scope,
        contents: mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.line.call(rule, buffer, scope);
        }),
      };
    }

    const rule = this.rootRule;
    return {
      ...scope,
      contents: mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.block.call(rule, scope);
      }),
    };
  }
}

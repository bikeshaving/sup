import { cloneDeep, cloneDeepWith, mapValues, merge, omit } from "lodash";
import { parse } from "./parser";
import {
  AbstractInterpreter,
  LineNode,
  OutputBuilder,
  PartialRule,
  RootNode,
  Rule,
  RuleExtension,
  RuleState,
  TagNode,
  TextNode,
} from "./types";
// NOTE: necessary b/c of eslint false positive
// Fixed here: github.com/nzakas/eslint-plugin-typescript/pull/153
/* eslint-disable-next-line */
import { GroupNode } from "./types";
import Scope from "./scope";

const noopBuilder: OutputBuilder<undefined, undefined> = {
  tag: () => undefined,
  text: () => undefined,
  line: () => undefined,
  block: () => undefined,
  join: () => undefined,
};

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

const textBuilder: OutputBuilder<string, string> = {
  truncate: "aroundMain",
  tag(node) {
    const groups = node.children;
    if (groups.length === 0) {
      return "";
    }
    const children = groups[groups.length - 1].data.text.trim();
    return children;
  },
  text(node) {
    return node.value;
  },
  line(node) {
    const children = node.data.text.trim();
    if (!children) {
      return "";
    }
    return node.data.text.trim() + "\n";
  },
  block(node) {
    return node.data.text;
  },
  join(a, b) {
    return a + b;
  },
};

const defaultRule = {
  childRules: [],
  aliases: [],
  consume(this: Rule, that: Rule) {
    if (this.type === "begin") {
      return !that || that.type !== "end";
    }
    return false;
  },
  textState: (state) => state,
  tagState: (state) => state,
  lineState: (state) => state,
  blockState: (state) => state,
  childState: (state) => state,
  outputs: {
    text: textBuilder,
  },
};

export default class Interpreter implements AbstractInterpreter {
  public initial = { text: "" };
  public defaultRule: Rule = {
    ...defaultRule,
    interpreter: this,
    type: "default",
  };
  public rootRule: Rule = this.defaultRule;
  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};
  protected readonly initialState: RuleState = {
    midline: false,
    path: [],
    data: {},
  };

  constructor(ruleExtensions: Partial<RuleExtension>[] = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({
    initial = {},
    defaultRule = {},
    rules = [],
  }: Partial<RuleExtension>): void {
    merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.rootRule = this.completeRule({});
    this.updateRuleCache(rules);
  }

  public getRule(name: string, path: string[]): Rule | undefined {
    let ruleCache = this.ruleCache;
    for (const parent of path) {
      const childCache = ruleCache[parent] && ruleCache[parent].childCache;
      ruleCache = { ...ruleCache, ...childCache };
    }
    return ruleCache[name] && ruleCache[name].rule;
  }

  public interpret(text: string, state?: RuleState): Record<string, any> {
    const parseResult = parse(text);
    state = {
      ...state,
      ...this.initialState,
      data: mapValues(this.initial, () => ({})),
    };
    const scope = new Scope({ data: state });
    const data = this.interpretRootNode(parseResult.root, scope);
    return {
      ...data,
      errors: parseResult.errors.concat(data.errors || []),
    };
  }

  public join(rule: Rule, data, data1) {
    return mapValues(data, (output, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, data[key], data1[key]);
    });
  }

  protected completeRule(partialRule: PartialRule, path: string[] = []): Rule {
    const rule = cloneRule(
      (partialRule.name && this.getRule(partialRule.name, path)) ||
        this.defaultRule,
    );
    rule.outputs = mapValues(this.initial, (_, key) =>
      merge(
        {},
        noopBuilder,
        this.defaultRule.outputs[key],
        rule.outputs[key],
        partialRule.outputs && partialRule.outputs[key],
      ),
    );
    if (partialRule.childRules != null) {
      rule.childRules = partialRule.childRules.map((childRule) => {
        return this.completeRule(
          childRule,
          partialRule.name != null ? [...path, partialRule.name] : path,
        );
      });
    }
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
    this.rules = [...this.rules, ...rules].map((rule) =>
      this.completeRule(rule),
    );
    merge(this.ruleCache, this.createRuleCache(this.rules));
  }

  protected interpretRootNode(
    root: RootNode,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    let lines: LineNode[] = root.children.map((line) => {
      const tag = this.getLineTag(line);
      return { ...line, tag, name: tag && tag.name };
    });
    let lines1: LineNode[] = [];
    let main: number | undefined;
    let prevLine: LineNode | undefined;
    while (lines.length) {
      let nextLine: LineNode;
      [nextLine, ...lines] = lines;
      const rule =
        nextLine.tag && this.getRule(nextLine.tag.name, scope.get("path"));
      if (prevLine) {
        if (rule && rule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = this.interpretLineNode(this.rootRule, prevLine, scope);
          lines1 = [...lines1, prevLine];
        }
      }
      if (rule) {
        [nextLine, lines] = this.interpretBlockNode(
          rule,
          nextLine,
          lines,
          scope,
        );
      } else {
        nextLine = this.interpretContents(this.rootRule, nextLine, scope);
      }
      if (scope.get("truncate") && main == null) {
        main = lines1.length;
      }
      prevLine = nextLine;
    }
    if (prevLine) {
      prevLine = this.interpretLineNode(this.rootRule, prevLine, scope);
      lines1 = [...lines1, prevLine];
    }
    root = {
      ...root,
      data: lines1.reduce((data, line, i) => {
        let data1 = line.data;
        if (main != null) {
          data1 = mapValues(data1, (output, key) => {
            main = main as number;
            const truncate = scope.get("truncate")[key];
            if (
              (i < main && ["beforeMain", "aroundMain"].includes(truncate)) ||
              (i > main && ["aroundMain", "afterMain"].includes(truncate))
            ) {
              return cloneDeep(this.initial[key]);
            }
            return output;
          });
        }
        return this.join(this.rootRule, data, data1);
      }, this.initial),
    };
    return this.join(
      this.rootRule,
      this.initial,
      mapValues(this.initial, (_, key) => {
        const builder = this.rootRule.outputs[key];
        return builder.block.call(this.rootRule, root, scope.toObject());
      }),
    );
  }

  protected interpretBlockNode(
    rule: Rule,
    block: LineNode,
    lines: LineNode[],
    scope: Scope<RuleState>,
  ): [LineNode, LineNode[]] {
    let childScope = this.addChildState(rule, scope, block);
    block = this.interpretContents(rule, block, childScope);
    block = this.interpretLineNode(rule, block, childScope);
    let lines1: LineNode[] = [];
    if (rule.type === "revision" && lines.length) {
      let revised: LineNode;
      [revised, ...lines] = lines;
      lines1 = [revised, block];
    } else if (!["begin", "end"].includes(rule.type)) {
      lines1 = [block];
    }
    let beginRule: Rule | undefined;
    if (rule.type === "begin") {
      const beginName = this.getBeginName(block);
      if (beginName) {
        beginRule = this.getRule(beginName, childScope.get("path"));
        block = { ...block, name: beginName };
      }
      if (beginRule) {
        childScope = this.addChildState(beginRule, childScope, block);
      }
    }
    let consume: any;
    let prevLine: LineNode | undefined;
    let beginCount = 0;
    while (lines.length) {
      let nextLine: LineNode;
      [nextLine, ...lines] = lines;
      const nextRule =
        nextLine.tag && this.getRule(nextLine.tag.name, childScope.get("path"));
      consume = rule.consume(nextRule, consume);
      if (
        beginCount === 0 &&
        ((nextRule && nextRule.type === "end") || !consume)
      ) {
        lines = [nextLine, ...lines];
        break;
      } else if (prevLine) {
        if (nextRule && nextRule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = this.interpretLineNode(
            beginRule || rule,
            prevLine,
            childScope,
          );
          lines1 = [...lines1, prevLine];
        }
      }
      if (nextRule) {
        [nextLine, lines] = this.interpretBlockNode(
          nextRule,
          nextLine,
          lines,
          childScope,
        );
        if (nextRule.type === "begin") {
          beginCount += 1;
        } else if (nextRule.type === "end") {
          beginCount = Math.max(0, beginCount - 1);
        }
      } else {
        nextLine = this.interpretContents(
          beginRule || rule,
          nextLine,
          childScope,
        );
      }
      prevLine = nextLine;
    }
    if (prevLine != null) {
      prevLine = this.interpretLineNode(
        beginRule || rule,
        prevLine,
        childScope,
      );
      lines1 = [...lines1, prevLine];
    }
    rule = (beginRule || rule) as Rule;
    block = {
      ...block,
      data: lines1.reduce(
        (data, line) => this.join(rule, data, line.data),
        this.initial,
      ),
    };
    block = {
      ...block,
      data: this.join(
        rule,
        this.initial,
        mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.block.call(rule, block, childScope.toObject());
        }),
      ),
    };
    this.blockState(rule, scope, block);
    return [block, lines];
  }

  protected interpretLineNode(
    rule: Rule,
    line: LineNode,
    scope: Scope<RuleState>,
  ): LineNode {
    line = {
      ...line,
      data: this.join(
        rule,
        this.initial,
        mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.line.call(rule, line, scope.toObject());
        }),
      ),
    };
    this.lineState(rule, scope.parent || scope, line);
    line = { ...line, wrapped: true };
    return line;
  }

  protected interpretContents<N extends LineNode | GroupNode>(
    rule: Rule,
    parent: N,
    scope: Scope<RuleState>,
  ): N {
    let data = cloneDeep(this.initial);
    for (const node of parent.children) {
      /* istanbul ignore else */
      if (node.type === "text") {
        data = this.interpretTextNode(rule, node, data, scope);
      } else if (node.type === "tag") {
        data = this.interpretTagNode(rule, node, data, scope);
      } else {
        /* eslint-disable-next-line */
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
    }
    // NODE: need to use Object.assign and not spread until this is fixed:
    // https://github.com/Microsoft/TypeScript/issues/10727
    return Object.assign({}, parent, { data });
  }

  protected interpretTextNode(
    rule: Rule,
    text: TextNode,
    data: Record<string, any>,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    data = this.join(
      rule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.text.call(rule, text, scope.toObject());
      }),
    );
    this.textState(rule, scope, text);
    return data;
  }

  protected interpretTagNode(
    rule: Rule,
    tag: TagNode,
    data: Record<string, any>,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    const childRule: Rule =
      this.getRule(tag.name, scope.get("path")) || this.defaultRule;
    const childScope = this.addChildState(rule, scope, tag);
    tag = {
      ...tag,
      children: tag.children.map((group) => {
        group = this.interpretContents(childRule, group, childScope);
        return group;
      }),
    };
    data = this.join(
      childRule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = childRule.outputs[key];
        return builder.tag.call(childRule, tag, scope.toObject());
      }),
    );
    this.tagState(rule, scope);
    return data;
  }

  protected getBeginName(block: LineNode): string | undefined {
    const name =
      (block.tag && block.tag.children[0] && block.tag.children[0].data.text) ||
      block.data.text;
    return name.trim() || undefined;
  }

  protected getLineTag(line: LineNode): TagNode | undefined {
    for (const node of line.children) {
      /* istanbul ignore else */
      if (node.type === "text") {
        if (node.value.trim()) {
          return;
        }
      } else if (node.type === "tag") {
        return node;
      } else {
        /* eslint-disable-next-line */
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
    }
    return;
  }

  protected textState(
    rule: Rule,
    scope: Scope<RuleState>,
    node: TextNode,
  ): void {
    const midline = scope.get("midline");
    scope.set({
      midline: (midline || !!node.value.trim()) && !node.newline,
    });
  }

  protected tagState(rule: Rule, scope: Scope<RuleState>): void {
    scope.set({ midline: true });
  }

  protected lineState(
    rule: Rule,
    scope: Scope<RuleState>,
    node: LineNode,
  ): void {
    if (node.wrapped) {
      return;
    }
    const state = scope.toObject();
    scope.set({
      midline: false,
      data: node.name
        ? mapValues(state.data, (data, key) => ({
            ...data,
            [node.name as string]: node.data[key],
          }))
        : state.data,
    });
  }

  protected blockState(
    rule: Rule,
    scope: Scope<RuleState>,
    node: LineNode,
  ): void {
    const state = scope.toObject();
    scope.set({
      truncate:
        rule.type === "main" && !state.truncate
          ? mapValues(rule.outputs, (builder) => builder.truncate)
          : state.truncate,
      data: node.name
        ? mapValues(state.data, (data, key) => ({
            ...data,
            [node.name as string]: node.data[key],
          }))
        : state.data,
    });
  }

  protected addChildState(
    rule: Rule,
    scope: Scope<RuleState>,
    node: LineNode | TagNode,
  ) {
    const path = scope.get("path");
    return scope.createChildScope({
      midline: node.type !== "line",
      path: rule.name != null ? [...path, rule.name] : path,
    });
  }
}

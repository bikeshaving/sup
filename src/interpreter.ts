import { cloneDeep, cloneDeepWith, mapValues, merge, omit } from "lodash";
import { parse } from "./parser";
import {
  AbstractInterpreter,
  GroupNode,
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
  line(this: Rule, node) {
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
  consume(this: Rule, rule: Rule) {
    if (this.type === "begin") {
      return !rule || rule.type !== "end";
    }
    return false;
  },
  textState: (state) => state,
  tagState: (state) => state,
  lineState: (state) => state,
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
    rulePath: [],
    data: {},
    dataPath: [],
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
    const data = this.interpretRootNode(parseResult.root, state);
    return {
      ...data,
      errors: parseResult.errors.concat(data.errors || []),
    };
  }

  protected completeRule(partialRule: PartialRule, path: string[] = []): Rule {
    const rule = cloneRule(
      (partialRule.name && this.getRule(partialRule.name, path)) ||
        this.defaultRule,
    );
    rule.outputs = mapValues(this.initial, (_, name) =>
      merge(
        {},
        noopBuilder,
        this.defaultRule.outputs[name],
        rule.outputs[name],
        partialRule.outputs && partialRule.outputs[name],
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
    state: RuleState,
  ): Record<string, any> {
    let lines: LineNode[] = root.children;
    let scope = [state];
    const result: LineNode[] = [];
    let main: number | undefined = undefined;
    while (lines.length) {
      let line: LineNode;
      [line, ...lines] = lines;
      const rule = this.getLineRule(line, scope[scope.length - 1].rulePath);
      if (rule && rule.type === "revision" && result.length) {
        const revised = result.pop() as LineNode;
        lines = [revised, ...lines];
      }
      [line, lines, scope] = this.interpretBlockNode(line, lines, scope);
      result.push(line);
      if (scope[scope.length - 1].truncate && main == null) {
        main = result.length - 1;
      }
    }
    root = {
      ...root,
      data: result.reduce(
        (data, line, i) =>
          mapValues(data, (output, name) => {
            const builder = this.rootRule.outputs[name];
            let output1 = builder.line.call(this.rootRule, line);
            if (main != null) {
              const truncate = scope[scope.length - 1].truncate[name];
              if (
                (i < main && ["beforeMain", "aroundMain"].includes(truncate)) ||
                (i > main && ["aroundMain", "afterMain"].includes(truncate))
              ) {
                output1 = cloneDeep(this.initial[name]);
              }
            }
            return builder.join.call(this.rootRule, output, output1);
          }),
        this.initial,
      ),
    };
    return mapValues(this.initial, (output, name) => {
      const builder = this.rootRule.outputs[name];
      const output1 = builder.block.call(this.rootRule, root);
      return builder.join.call(this.rootRule, output, output1);
    });
  }

  protected interpretBlockNode(
    block: LineNode,
    lines: LineNode[],
    scope: RuleState[],
  ): [LineNode, LineNode[], RuleState[]] {
    block = { ...block, tag: this.getLineTag(block) };
    let rule = this.getLineRule(block, scope[scope.length - 1].rulePath);
    if (!rule) {
      [block, scope] = this.interpretLineNode(this.defaultRule, block, scope);
      return [block, lines, scope];
    }
    scope = this.addChildState(rule, scope, block);
    [block, scope] = this.interpretLineNode(rule, block, scope);
    block = {
      ...block,
      name: this.getBlockName(rule, block, scope[scope.length - 1].rulePath),
    };
    let result: LineNode[];
    if (["begin", "end"].includes(rule.type)) {
      result = [];
    } else if (rule.type === "revision" && lines.length) {
      let revised: LineNode;
      [revised, ...lines] = lines;
      result = [revised, block];
    } else {
      result = [block];
    }
    let childLines: LineNode[];
    [childLines, lines] = this.consume(rule, lines, scope[scope.length - 1]);
    let beginRule: Rule | undefined =
      block.name == null || block.name === (block.tag && block.tag.name)
        ? undefined
        : this.getRule(block.name, scope[scope.length - 1].rulePath);
    if (beginRule) {
      scope = this.addChildState(beginRule, scope, block);
      rule = beginRule;
    }
    while (childLines.length) {
      let line: LineNode;
      [line, ...childLines] = childLines;
      if (rule.type === "revision" && result.length) {
        const revised = result.pop() as LineNode;
        lines = [revised, ...lines];
      }
      [line, childLines, scope] = this.interpretBlockNode(
        line,
        childLines,
        scope,
      );
      result.push(line);
    }
    block = {
      ...block,
      data: result.reduce(
        (data, line) =>
          mapValues(data, (output, name) => {
            const builder = (rule as Rule).outputs[name];
            const output1 = builder.line.call(rule, line);
            return builder.join.call(rule, output, output1);
          }),
        this.initial,
      ),
    };
    block = {
      ...block,
      data: mapValues(this.initial, (output, name) => {
        const builder = (rule as Rule).outputs[name];
        const output1 = builder.block.call(rule, block);
        return builder.join.call(rule, output, output1);
      }),
      wrapped: true,
    };
    scope = scope.slice(0, beginRule ? -2 : -1).map((state) => {
      return this.lineState(rule as Rule, state, block);
    });
    return [block, lines, scope];
  }

  protected consume(
    rule: Rule,
    lines: LineNode[],
    state: RuleState,
  ): [LineNode[], LineNode[]] {
    let found = -1;
    let beginCount = 0;
    for (const [i, line] of lines.entries()) {
      let result: any;
      const childRule = this.getLineRule(line, state.rulePath);
      if (beginCount === 0) {
        result = rule.consume(childRule, result);
        if (!result) {
          found = i;
          break;
        }
      }
      if (childRule) {
        if (childRule.type === "begin") {
          beginCount += 1;
        } else if (childRule.type === "end") {
          beginCount = Math.max(0, beginCount - 1);
        }
      }
    }
    if (found === -1) {
      return [lines, []];
    }
    return [lines.slice(0, found), lines.slice(found)];
  }

  protected interpretLineNode(
    rule: Rule,
    line: LineNode,
    scope: RuleState[],
  ): [LineNode, RuleState[]] {
    line = { ...line, data: cloneDeep(this.initial) };
    for (const node of line.children) {
      let data = line.data;
      /* istanbul ignore else */
      if (node.type === "text") {
        [data, scope] = this.interpretTextNode(rule, node, data, scope);
      } else if (node.type === "tag") {
        [data, scope] = this.interpretTagNode(rule, node, data, scope);
      } else {
        /* eslint-disable-next-line */
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
      line = { ...line, data };
    }
    return [line, scope];
  }

  protected interpretGroupNode(
    rule: Rule = this.rootRule,
    group: GroupNode,
    scope: RuleState[],
  ): [GroupNode, RuleState[]] {
    let data = cloneDeep(this.initial);
    for (const node of group.children) {
      /* istanbul ignore else */
      if (node.type === "text") {
        [data, scope] = this.interpretTextNode(rule, node, data, scope);
      } else if (node.type === "tag") {
        [data, scope] = this.interpretTagNode(rule, node, data, scope);
      } else {
        /* eslint-disable-next-line */
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
      group = { ...group, data };
    }
    return [group, scope];
  }

  protected interpretTextNode(
    rule: Rule,
    text: TextNode,
    data: Record<string, any>,
    scope: RuleState[],
  ): [Record<string, any>, RuleState[]] {
    const state = scope[scope.length - 1];
    data = mapValues(data, (output, name) => {
      const builder = rule.outputs[name];
      const output1 = builder.text.call(rule, text, state);
      return builder.join.call(rule, output, output1);
    });
    scope = scope.map((state) => this.textState(rule, state, text));
    return [data, scope];
  }

  protected interpretTagNode(
    rule: Rule,
    tag: TagNode,
    data: Record<string, any>,
    scope: RuleState[],
  ): [Record<string, any>, RuleState[]] {
    let state = scope[scope.length - 1];
    const childRule =
      this.getRule(tag.name, state.rulePath) || this.defaultRule;
    scope = this.addChildState(rule, scope, tag);
    state = scope[scope.length - 1];
    tag = {
      ...tag,
      children: tag.children.map((group) => {
        [group, scope] = this.interpretGroupNode(childRule, group, scope);
        return group;
      }),
    };
    data = mapValues(data, (output, name) => {
      const builder = childRule.outputs[name];
      const output1 = builder.tag.call(childRule, tag, state);
      return builder.join.call(childRule, output, output1);
    });
    scope = scope.slice(0, -1).map((state) => {
      return this.tagState(childRule, state, tag);
    });
    return [data, scope];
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

  protected getLineRule(line: LineNode, path: string[]): Rule | undefined {
    const tag = this.getLineTag(line);
    return tag && this.getRule(tag.name, path);
  }

  protected getBlockName(
    rule: Rule,
    block: LineNode,
    path: string[],
  ): string | undefined {
    let name = "";
    let blockRule: Rule | undefined;
    if (rule.type === "begin") {
      name = (
        (block.tag &&
          block.tag.children[0] &&
          block.tag.children[0].data.text) ||
        block.data.text
      ).trim();
      if (name) {
        blockRule = this.getRule(name, path);
      }
    }
    return (
      (blockRule && blockRule.name) ||
      name ||
      rule.name ||
      (block.tag && block.tag.name) ||
      undefined
    );
  }

  protected textState(rule: Rule, state: RuleState, node: TextNode) {
    state = {
      ...state,
      midline: (state.midline || !!node.value.trim()) && !node.newline,
    };
    return rule.textState(state, node);
  }

  protected tagState(rule: Rule, state: RuleState, node: TagNode) {
    state = {
      ...state,
      midline: true,
    };
    return rule.tagState(state, node);
  }

  protected lineState(rule: Rule, state: RuleState, node: LineNode) {
    state = {
      ...state,
      midline: false,
      truncate:
        rule.type === "main" && !state.truncate
          ? mapValues(rule.outputs, (builder) => builder.truncate)
          : state.truncate,
      data: node.name
        ? mapValues(state.data, (data, name) => ({
            ...data,
            [node.name as string]: node.data[name],
          }))
        : state.data,
    };
    return rule.lineState(state, node);
  }

  protected addChildState(
    rule: Rule,
    scope: RuleState[],
    node: LineNode | TagNode,
  ) {
    let state = scope[scope.length - 1];
    state = {
      ...state,
      rulePath:
        rule.name != null ? [...state.rulePath, rule.name] : state.rulePath,
    };
    return [...scope, rule.childState(state, omit(node, ["children"]))];
  }
}

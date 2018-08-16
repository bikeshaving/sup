import { cloneDeep, cloneDeepWith, mapValues, merge, omit } from "lodash";
import { parse } from "./parser";
import {
  AbstractInterpreter,
  LineNode,
  OutputBuilder,
  PartialRule,
  RootNode,
  Rule,
  RuleType,
  RuleExtension,
  RuleState,
  TagNode,
  TextNode,
} from "./types";
// NOTE: necessary b/c of eslint false positive
// Fixed here: github.com/nzakas/eslint-plugin-typescript/pull/153
/* eslint-disable-next-line no-unused-vars */
import { GroupNode } from "./types";
import Scope from "./scope";

const START_TYPES: RuleType[] = ["begin", "describe", "list"];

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
    if (node.newline) {
      return "";
    }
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
  // TODO: this type not detected by eslint
  /* eslint-disable-next-line no-unused-vars */
  consume(this: Rule) {
    return START_TYPES.includes(this.type);
  },
  outputs: {
    text: textBuilder,
  },
};

export default class Interpreter implements AbstractInterpreter {
  public initial = { text: "" };
  public defaultRule: Rule = {
    ...defaultRule,
    type: "default",
    interpreter: this,
  };
  public rootRule: Rule = this.defaultRule;
  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};
  protected readonly initialState: RuleState = {
    midline: false,
    path: [],
    data: {},
    truncate: undefined,
  };

  constructor(ruleExtensions: Partial<RuleExtension>[] = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({
    initial = {},
    defaultRule = {},
    rootRule = {},
    rules = [],
  }: Partial<RuleExtension>): void {
    merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.rootRule = this.completeRule(rootRule);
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
      const nextRule =
        nextLine.name && this.getRule(nextLine.name, scope.get("path"));
      if (prevLine) {
        if (nextRule && nextRule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = this.interpretLineNode(this.rootRule, prevLine, scope);
          lines1 = [...lines1, prevLine];
        }
      }
      if (nextLine.name) {
        [nextLine, lines] = this.interpretBlockNode(
          nextRule || this.defaultRule,
          nextLine,
          lines,
          scope,
        );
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
        if (main != null && scope.get("truncate")) {
          data1 = mapValues(data1, (output, key) => {
            const truncate = scope.get("truncate")[key];
            if (
              (i < (main as number) &&
                ["beforeMain", "aroundMain"].includes(truncate)) ||
              (i > (main as number) &&
                ["aroundMain", "afterMain"].includes(truncate))
            ) {
              return cloneDeep(this.initial[key]);
            }
            return output;
          });
        }
        return this.join(this.rootRule, data, data1);
      }, this.initial),
    };
    const state = scope.toObject();
    return this.join(
      this.rootRule,
      this.initial,
      mapValues(this.initial, (_, key) => {
        const builder = this.rootRule.outputs[key];
        return builder.block.call(this.rootRule, root, state);
      }),
    );
  }

  protected interpretBlockNode(
    rule: Rule,
    block: LineNode,
    lines: LineNode[],
    scope: Scope<RuleState>,
  ): [LineNode, LineNode[]] {
    const childScope = scope.createChildScope((state) => ({
      startType: undefined,
      data: mapValues(this.initial, () => {
        const data: any = rule.type === "list" ? [] : {};
        data.__start__ = rule.type;
        return data;
      }),
      path: rule.name ? [...state.path, rule.name] : state.path,
    }));
    block = this.interpretLineNode(rule, block, childScope);
    let lines1: LineNode[] = [];
    if (rule.type === "revision" && lines.length) {
      let revised: LineNode;
      [revised, ...lines] = lines;
      lines1 = [revised, block];
    } else if (!START_TYPES.includes(rule.type) && rule.type !== "end") {
      lines1 = [block];
    }
    const consume = rule.consume.bind(rule);
    if (START_TYPES.includes(rule.type)) {
      childScope.set("startType", rule.type);
      block = { ...block, name: this.getStartName(block) || block.name };
      const childRule = block.name
        ? this.getRule(block.name, childScope.get("path"))
        : undefined;
      if (childRule && childRule.name) {
        childScope.update("path", (path) => [
          ...path,
          childRule.name as string,
        ]);
      }
      rule = childRule || this.defaultRule;
    }
    let prevLine: LineNode | undefined;
    let consumeResult: any;
    let startCount = 0;
    while (lines.length) {
      let nextLine: LineNode;
      [nextLine, ...lines] = lines;
      const nextRule = nextLine.name
        ? this.getRule(nextLine.name, childScope.get("path"))
        : undefined;
      consumeResult = consume(nextRule, consumeResult);
      if (
        startCount === 0 &&
        ((nextRule && nextRule.type === "end") || !consumeResult)
      ) {
        lines = [nextLine, ...lines];
        break;
      } else if (prevLine) {
        if (nextRule && nextRule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = this.interpretLineNode(rule, prevLine, childScope);
          lines1 = [...lines1, prevLine];
        }
      }
      if (nextLine.name) {
        [nextLine, lines] = this.interpretBlockNode(
          nextRule || this.defaultRule,
          nextLine,
          lines,
          childScope,
        );
      }
      if (nextRule) {
        if (START_TYPES.includes(nextRule.type)) {
          startCount += 1;
        } else if (nextRule.type === "end") {
          startCount = Math.max(0, startCount - 1);
        }
      }
      prevLine = nextLine;
    }
    if (prevLine != null) {
      prevLine = this.interpretLineNode(rule, prevLine, childScope);
      lines1 = [...lines1, prevLine];
    }
    block = {
      ...block,
      data: lines1.reduce(
        (data, line) => this.join(rule, data, line.data),
        this.initial,
      ),
    };
    const localData = childScope.get("data");
    scope.set("localData", localData);
    const state = scope.toObject();
    block = {
      ...block,
      data: this.join(
        rule,
        this.initial,
        mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.block.call(rule, block, state);
        }),
      ),
    };

    const data = ["describe", "list"].includes(childScope.get("startType"))
      ? localData
      : block.data;
    scope.set({
      truncate:
        rule.type === "main" && !state.truncate
          ? mapValues(rule.outputs, (builder) => builder.truncate)
          : state.truncate,
      data:
        rule.type !== "end"
          ? this.updateData(block, state.data, data)
          : state.data,
    });
    return [block, lines];
  }

  protected interpretLineNode(
    rule: Rule,
    line: LineNode,
    scope: Scope<RuleState>,
  ): LineNode {
    const childScope = scope.createChildScope((state) => ({
      midline: false,
      localData: undefined,
      startType: undefined,
      path: rule.name ? [...state.path, rule.name] : state.path,
    }));
    if (!line.wrapped) {
      line = this.interpretContents(rule, line, childScope);
    }
    const state = scope.toObject();
    line = {
      ...line,
      data: this.join(
        rule,
        this.initial,
        mapValues(this.initial, (_, key) => {
          const builder = rule.outputs[key];
          return builder.line.call(rule, line, state);
        }),
      ),
    };
    if (
      !START_TYPES.includes(rule.type) &&
      rule.type !== "end" &&
      !line.wrapped
    ) {
      scope.set({
        midline: false,
        data: this.updateData(line, state.data, line.data),
      });
    }
    return { ...line, wrapped: true };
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
    const state = scope.toObject();
    data = this.join(
      rule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.text.call(rule, text, state);
      }),
    );
    scope.update("midline", (midline) => {
      return (midline || !!text.value.trim()) && !text.newline;
    });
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
    const childScope = scope.createChildScope((state) => ({
      midline: true,
      path: rule.name != null ? [...state.path, rule.name] : state.path,
    }));
    tag = {
      ...tag,
      children: tag.children.map((group) => {
        group = this.interpretContents(childRule, group, childScope);
        return group;
      }),
    };
    const state = scope.toObject();
    data = this.join(
      childRule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = childRule.outputs[key];
        return builder.tag.call(childRule, tag, state);
      }),
    );
    scope.set({ midline: true });
    return data;
  }

  protected getStartName(line: LineNode): string | undefined {
    const name =
      (line.tag && line.tag.children[0] && line.tag.children[0].data.text) ||
      line.data.text;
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

  protected updateData(
    line: LineNode,
    data: Record<string, any>,
    localData: Record<string, any>,
  ) {
    return mapValues(data, (output, key) => {
      if (Array.isArray(output)) {
        const pair = line.name ? [localData[key], line.name] : [localData[key]];
        const output1: any = [...output, pair];
        output1.__start__ = (output as any).__start__;
        return output1;
      } else if (!line.name) {
        return output;
      }
      return {
        ...output,
        [line.name]: localData[key],
      };
    });
  }
}

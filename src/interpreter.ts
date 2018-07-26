import { cloneDeep, cloneDeepWith, merge, omit } from "lodash";
import { createImplicitGroup, createImplicitTag } from "./factories";
import { parse } from "./parser";
import {
  AbstractInterpreter,
  ContentNode,
  Line,
  OutputBuilder,
  PartialRule,
  Rule,
  RuleExtension,
  RuleState,
  TagNode,
  TextNode,
} from "./types";

const noop = () => undefined;
const noopOutputBuilder: OutputBuilder<void, void> = {
  tag: noop,
  text: noop,
  line: noop,
  join: noop,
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

export default class Interpreter implements AbstractInterpreter {
  public initial;

  public defaultRule: Rule = {
    interpreter: this,
    type: "default",
    aliases: [],
    consume(prev, next, state) {
      if (this.type === "begin") {
        return (
          next.type !== "tag" ||
          this.interpreter.getRule(next.name, state).type !== "end"
        );
      } else if (!["default", "inline"].includes(this.type)) {
        return prev == null || prev.type !== "text" || !prev.newline;
      }
      return false;
    },
    rearrange(node, state) {
      if (this.type === "begin") {
        let implicitGroup = node.children.find((group) => !!group.implicit);
        if (!implicitGroup) {
          return node;
        }
        const children = node.children.filter((group) => !group.implicit);
        let childTagRef = children[0];
        if (!childTagRef) {
          const [refContents, groupContents] = this.interpreter.splitNodesWith(
            this,
            implicitGroup.children,
            state,
            (prev) => prev == null || prev.type !== "text" || !prev.newline,
          );
          if (!refContents.length || !groupContents.length) {
            return node;
          }
          childTagRef = createImplicitGroup(refContents);
          implicitGroup = createImplicitGroup(groupContents);
        }
        const childTagName = childTagRef.rawChildren.trim();
        const childRule = this.interpreter.getRule(childTagName, state);
        const childGroups = children.slice(1).concat(implicitGroup);
        if (childRule.type === "multiline" || childRule.type === "main") {
          const childTag = createImplicitTag(
            childTagName,
            childGroups,
            childTagRef,
          );
          const group = createImplicitGroup([childTag]);
          node = { ...node, children: [childTagRef, group] };
        } else {
          node = { ...node, children: [childTagRef, ...childGroups] };
        }
      }
      return node;
    },
    childState(state) {
      return state;
    },
    textState(state) {
      return state;
    },
    nextState(state) {
      return state;
    },
    childRules: [],
    outputs: {},
  };
  public invalidRule: Rule;
  public rootRule: Rule;

  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};
  protected readonly initialState: RuleState = {
    midline: false,
    path: [],
  };

  constructor(ruleExtensions: Partial<RuleExtension>[] = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({
    initial = {},
    defaultRule = {},
    rules = [],
  }: Partial<RuleExtension>): void {
    this.initial = merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.invalidRule = cloneRule(this.defaultRule);
    this.rootRule = { ...cloneRule(this.defaultRule), type: "multiline" };
    this.updateRuleCache(rules);
  }

  public getRule(name: string, state: RuleState): Rule {
    let ruleCache = this.ruleCache;
    for (const parent of state.path) {
      const childCache = ruleCache[parent] && ruleCache[parent].childCache;
      ruleCache = { ...ruleCache, ...childCache };
    }
    const rule = ruleCache[name] && ruleCache[name].rule;
    if (rule == null) {
      return this.defaultRule;
    } else if (rule.type !== "inline" && state.midline) {
      return this.invalidRule;
    }
    return rule;
  }

  public splitNodesWith(
    rule: Rule,
    nodes: ContentNode[],
    state: RuleState,
    predicate: (
      prev: ContentNode | undefined,
      next: ContentNode,
      state: RuleState,
    ) => boolean,
  ): [ContentNode[], ContentNode[]] {
    let beginCount = 0;
    let split = -1;
    for (const [i, node] of nodes.entries()) {
      if (beginCount <= 0 && !predicate(nodes[i - 1], node, state)) {
        split = i;
        break;
      } else {
        if (node.type === "text") {
          state = this.textState(rule, state, node);
        } else if (node.type === "tag") {
          const rule1 = this.getRule(node.name, state);
          if (rule1.type === "begin") {
            beginCount++;
          } else if (rule1.type === "end") {
            beginCount = Math.max(0, beginCount - 1);
          }
          state = this.nextState(rule1, state, node);
        }
      }
    }
    if (split === -1) {
      return [nodes, []];
    }
    return [nodes.slice(0, split), nodes.slice(split)];
  }

  public interpret(text: string, state?: RuleState): Record<string, any> {
    const parseResult = parse(text);
    state = { ...state, ...this.initialState };
    const [result] = this.interpretNodes(this.rootRule, parseResult.nodes, [
      state,
    ]);
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
  }

  // TODO: find a way to use lodash.merge instead
  protected completeRule(
    partialRule: PartialRule,
    state: RuleState = this.initialState,
  ): Rule {
    let rule =
      partialRule.name == null
        ? this.defaultRule
        : this.getRule(partialRule.name, state);
    rule = cloneRule(rule);
    for (const outputName of Object.keys(this.initial)) {
      rule.outputs[outputName] = merge(
        {},
        noopOutputBuilder,
        this.defaultRule.outputs[outputName],
        rule.outputs[outputName],
        partialRule.outputs && partialRule.outputs[outputName],
      );
    }
    if (partialRule.childRules != null) {
      rule.childRules = partialRule.childRules.map((childRule) => {
        let childState = state;
        if (partialRule.name != null) {
          childState = {
            ...state,
            path: [...state.path, partialRule.name],
          };
        }
        return this.completeRule(childRule, childState);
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
    rules = [...this.rules, ...rules];
    this.rules = rules.map((rule) => this.completeRule(rule));
    merge(this.ruleCache, this.createRuleCache(this.rules));
  }

  protected interpretNodes(
    rule: Rule = this.rootRule,
    nodes: ContentNode[],
    scope: RuleState[],
  ): [Record<string, any>, RuleState[]] {
    let lines: Line[] = [
      { data: cloneDeep(this.initial), children: [], rawChildren: "" },
    ];

    let node: ContentNode;
    while (nodes.length > 0) {
      /* istanbul ignore if */
      if (!lines.length) {
        throw new Error("Empty lines array");
      }
      [node, ...nodes] = nodes;
      /* istanbul ignore else */
      const state = scope[scope.length - 1];
      if (node.type === "text") {
        lines = this.interpretTextNode(rule, node, lines, state);
        scope = this.textScope(rule, scope, node);
      } else if (node.type === "tag") {
        const childRule = this.getRule(node.name, state);
        [node, nodes] = this.group(childRule, node, nodes, state);
        [lines, scope] = this.interpretTagNode(childRule, node, lines, scope);
        scope = this.nextScope(childRule, scope, node);
        // NOTE: we have to prevent beforeMain from propagating past the root or tags after the main tag will erase the contents after the main tag and we can’t put this in this.nextScope
        if (rule === this.rootRule) {
          scope = scope.map((state) => {
            let truncate = state.truncate;
            if (truncate == null) {
              return state;
            }
            for (const [outputName, truncateType] of Object.entries(truncate)) {
              if (truncateType === "beforeMain") {
                truncate = { ...truncate, [outputName]: undefined };
              } else if (truncateType === "aroundMain") {
                truncate = { ...truncate, [outputName]: "afterMain" };
              }
            }
            return { ...state, truncate };
          });
        }
      } else {
        // eslint-disable-next-line
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
    }

    const data = this.joinLines(rule, lines);
    return [data, scope];
  }

  protected textState(rule: Rule, state: RuleState, node: TextNode) {
    state = {
      ...state,
      midline: (state.midline || !!node.value.trim()) && !node.newline,
    };
    return rule.textState(state, node);
  }

  protected textScope(rule: Rule, scope: RuleState[], node: TextNode) {
    return scope.map((state) => this.textState(rule, state, node));
  }

  protected nextState(rule: Rule, state: RuleState, node: TagNode) {
    if (rule.type === "main") {
      let truncate = {};
      for (const outputName of Object.keys(rule.outputs)) {
        truncate = {
          ...truncate,
          [outputName]: rule.outputs[outputName].truncate,
        };
      }
      state = { ...state, truncate };
    }
    return rule.nextState(
      { ...state, midline: ["default", "inline"].includes(rule.type) },
      node,
    );
  }

  protected nextScope(rule: Rule, scope: RuleState[], node: TagNode) {
    return scope.map((state) => this.nextState(rule, state, node));
  }

  protected addChildScope(rule: Rule, scope: RuleState[], node: TagNode) {
    let state = scope[scope.length - 1];
    state = {
      ...state,
      path: [...state.path, node.name],
      midline: !["multiline", "main", "begin"].includes(rule.type),
    };
    return [...scope, rule.childState(state, omit(node, ["children"]))];
  }

  protected interpretTextNode(
    rule: Rule,
    node: TextNode,
    lines: Line[],
    state: RuleState,
  ): Line[] {
    let line = lines.pop() as Line;
    line = {
      ...line,
      children: [...line.children, node],
      rawChildren: line.rawChildren + node.value,
    };
    for (const [outputName, output] of Object.entries(line.data)) {
      if (
        state.truncate != null &&
        ["aroundMain", "afterMain"].includes(state.truncate[outputName])
      ) {
        continue;
      }

      const outputBuilder = rule.outputs[outputName];
      line = {
        ...line,
        data: {
          ...line.data,
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.text.call(rule, node, state),
          ),
        },
      };
    }
    lines.push(line);
    if (node.newline && ["multiline", "main"].includes(rule.type)) {
      lines.push({
        data: cloneDeep(this.initial),
        children: [],
        rawChildren: "",
      });
    }
    return lines;
  }

  protected interpretTagNode(
    rule: Rule,
    node: TagNode,
    lines: Line[],
    scope: RuleState[],
  ): [Line[], RuleState[]] {
    // NOTE: state is modified as we interpret each group so we need to store truncate in a variable here.
    scope = this.addChildScope(rule, scope, node);
    let state = scope[scope.length - 1];
    const initialTruncate = state.truncate;
    node = {
      ...node,
      children: node.children.map((group) => {
        let data;
        // NOTE: THIS REASSIGNS "state" IN ABOVE SCOPE!!!
        [data, scope] = this.interpretNodes(rule, group.children, scope);
        state = scope[scope.length - 1];
        return { ...group, data };
      }),
    };
    let line = ["default", "inline"].includes(rule.type)
      ? (lines.pop() as Line)
      : {
          data: cloneDeep(this.initial),
          name: node.name,
          children: [],
          rawChildren: "",
        };
    line = {
      ...line,
      children: [...line.children, node],
      rawChildren: line.rawChildren + node.raw,
    };
    if (rule.type === "revision") {
      [node, lines] = this.revise(rule, node, lines);
    }
    if (state.truncate != null) {
      lines = lines.map((prevLine) => {
        for (const outputName of Object.keys(this.initial)) {
          if (
            ["beforeMain", "aroundMain"].includes(state.truncate[outputName])
          ) {
            prevLine = {
              ...prevLine,
              data: {
                ...prevLine.data,
                [outputName]: cloneDeep(this.initial[outputName]),
              },
            };
          }
        }
        return prevLine;
      });
    }
    for (const [outputName, output] of Object.entries(line.data)) {
      if (
        initialTruncate != null &&
        ["aroundMain", "afterMain"].includes(initialTruncate[outputName])
      ) {
        continue;
      }
      const outputBuilder = rule.outputs[outputName];
      line = {
        ...line,
        data: {
          ...line.data,
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.tag.call(rule, node, state),
          ),
        },
      };
    }
    lines.push(line);
    if (!["default", "inline"].includes(rule.type)) {
      lines.push({
        data: cloneDeep(this.initial),
        children: [],
        rawChildren: "",
      });
    }
    return [lines, scope.slice(0, -1)];
  }

  protected group(
    rule: Rule,
    node: TagNode,
    nodes: ContentNode[],
    state: RuleState,
  ): [TagNode, ContentNode[]] {
    let consumed: ContentNode[];
    [consumed, nodes] = this.splitNodesWith(
      rule,
      nodes,
      state,
      rule.consume.bind(rule),
    );
    if (consumed.length) {
      const group = createImplicitGroup(consumed);
      node = { ...node, children: [...node.children, group] };
    }
    node = rule.rearrange(node, state);
    return [node, nodes];
  }

  protected revise(
    rule: Rule,
    node: TagNode,
    lines: Line[],
  ): [TagNode, Line[]] {
    const prevLines: Line[] = [];
    do {
      const prevLine = lines.pop();
      if (prevLine) {
        prevLines.unshift(prevLine);
      }
    } while (lines.length && !prevLines[0].rawChildren.trim());
    if (prevLines.length) {
      const contents = prevLines.reduce(
        (contents1, line) => contents1.concat(line.children),
        [] as ContentNode[],
      );
      const data = this.joinLines(rule, prevLines);
      const group = createImplicitGroup(contents, data);
      node = { ...node, children: [group, ...node.children] };
    }
    return [node, lines];
  }

  protected joinLines(rule: Rule, lines: Line[]): Record<string, any> {
    const data = cloneDeep(this.initial);
    for (const [i, line] of lines.entries()) {
      for (const [outputName, output] of Object.entries(line.data)) {
        const outputBuilder = rule.outputs[outputName];
        data[outputName] = outputBuilder.join.call(
          rule,
          data[outputName],
          ["default", "inline"].includes(rule.type)
            ? output
            : outputBuilder.line.call(rule, line, i),
        );
      }
    }
    return data;
  }
}

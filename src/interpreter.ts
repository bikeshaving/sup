import { parse } from "./parser";
import * as defaults from "./rules/index";
import {
  ContentToken,
  GroupToken,
  Line,
  OutputBuilder,
  PartialRule,
  PartialRuleMap,
  Rule,
  RuleExtension,
  RuleMap,
  TagToken,
  TextToken,
} from "./types";

const noop = () => undefined;
const noopOutputBuilder: OutputBuilder<any> = {
  tag: noop,
  text: noop,
  line: noop,
  join: noop,
};

function mergeRules(
  oldRules: PartialRuleMap = {},
  newRules: PartialRuleMap = {},
) {
  let rules = oldRules;
  for (const name of Object.keys(newRules)) {
    rules = {
      ...rules,
      [name]: {
        ...oldRules[name],
        ...newRules[name],
        outputs: {
          ...(oldRules[name] && oldRules[name].outputs),
          ...(newRules[name] && newRules[name].outputs),
        },
        childRules: mergeRules(
          oldRules[name] && oldRules[name].childRules,
          newRules[name] && newRules[name].childRules,
        ),
      },
    };
  }
  return rules;
}

function cloneRule(rule: Rule) {
  const outputs = {};
  for (const [outputName, outputBuilder] of Object.entries(rule.outputs)) {
    outputs[outputName] = { ...outputBuilder };
  }
  return {
    ...rule,
    outputs,
    childRules: { ...rule.childRules },
  };
}

function completeRule(partialRule: PartialRule, baseRule: Rule): Rule {
  const rule = cloneRule(baseRule);
  for (const key of Object.keys(partialRule)) {
    if (
      key !== "outputs" &&
      key !== "childRules" &&
      partialRule[key] !== undefined
    ) {
      rule[key] = partialRule[key];
    }
  }
  if (partialRule.outputs) {
    for (const [outputName, partialOutputBuilder] of Object.entries(
      partialRule.outputs,
    )) {
      const outputBuilder = rule.outputs[outputName]
        ? { ...rule.outputs[outputName] }
        : { ...noopOutputBuilder };
      for (const [methodName, method] of Object.entries(partialOutputBuilder)) {
        if (method !== undefined) {
          outputBuilder[methodName] = method;
        }
      }
      rule.outputs[outputName] = outputBuilder;
    }
  }
  if (partialRule.childRules) {
    for (const [name, childRule] of Object.entries(partialRule.childRules)) {
      rule.childRules[name] = completeRule(
        childRule,
        rule.childRules[name] || baseRule,
      );
    }
  }
  return rule;
}

function bindOutputBuilders(rule: Rule) {
  rule = cloneRule(rule);
  for (const outputBuilder of Object.values(rule.outputs)) {
    for (const [name, method] of Object.entries(outputBuilder)) {
      outputBuilder[name] = method.bind(rule);
    }
  }
  if (rule.childRules) {
    for (const [name, childRule] of Object.entries(rule.childRules)) {
      rule.childRules[name] = bindOutputBuilders(childRule);
    }
  }
  return rule;
}

function prepareRules(rules: PartialRuleMap, baseRule: Rule): RuleMap {
  let preparedRules = {};
  for (const [name, rule] of Object.entries(rules)) {
    preparedRules = {
      ...preparedRules,
      [name]: bindOutputBuilders(completeRule(rule, baseRule)),
    };
  }
  return preparedRules;
}

export default class Interpreter {
  public initial;

  public rules: RuleMap;
  public defaultRule: Rule = {
    interpreter: this,
    type: "inline",
    group(tag, tokens) {
      return [tag, tokens];
    },
    childState(s) {
      return s;
    },
    textState(s) {
      return s;
    },
    nextState(s) {
      return s;
    },
    childRules: {},
    outputs: {},
  };
  public preventBlockRule: Rule;
  public rootRule: Rule;

  protected unboundRules: PartialRuleMap;
  protected unboundDefaultRule: Rule;

  protected initialState = {
    preventBlock: false,
    namepath: [],
  };

  constructor(options: Partial<RuleExtension> = {}) {
    this.extend({
      initial: options.initial || defaults.initial,
      defaultRule: options.defaultRule || defaults.defaultRule,
      rules: options.rules || defaults.rules,
    });
  }

  public extend({ initial, defaultRule, rules }: Partial<RuleExtension>): void {
    this.initial = { ...this.initial, ...initial };
    this.unboundDefaultRule = completeRule(defaultRule || {}, this.defaultRule);
    this.unboundRules = mergeRules(this.unboundRules, rules);
    this.rules = prepareRules(this.unboundRules, this.unboundDefaultRule);
    this.defaultRule = bindOutputBuilders(this.unboundDefaultRule);
    this.preventBlockRule = bindOutputBuilders(
      cloneRule(this.unboundDefaultRule),
    );
    this.rootRule = bindOutputBuilders(
      cloneRule({
        ...this.unboundDefaultRule,
        type: "multiline",
      }),
    );
  }

  public getRule(name, state): Rule {
    let rules = this.rules;
    for (const parent of state.namepath) {
      rules = { ...rules, ...rules[parent].childRules };
    }
    const rule = rules[name];
    if (rule == null) {
      return this.defaultRule;
    } else if (rule.type !== "inline" && state.preventBlock) {
      return this.preventBlockRule;
    }
    return rule;
  }

  public interpret(text: string, state?: any) {
    state = { ...state, ...this.initialState };
    const parseResult = parse(text);
    const tokens = this.groupTokens(parseResult.tokens, this.rootRule, state);
    const result = this.interpretTokens(tokens, this.rootRule, state);
    return { ...result, errors: [...parseResult.errors, ...result.errors] };
  }

  protected runTokens<R>(
    tokens: ContentToken[],
    initial: R,
    rule: Rule,
    state: any,
    method: (
      result: R,
      tokens: ContentToken[],
      rule: Rule,
      state: any,
    ) => [R, ContentToken[]],
  ): R {
    let result = initial;
    let token: ContentToken;
    while (tokens.length > 0) {
      token = tokens[0];
      let childRule: Rule | undefined;
      let childState: any;
      let nextState: any;
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        childRule = this.getRule(token.name, state);
        childState = childRule.childState(state, token);
        nextState = childRule.nextState(state, token);
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
      const [result1, tokens1] = method.call(
        this,
        result,
        tokens,
        childRule || rule,
        childState || state,
      );
      if (tokens1.length >= tokens.length) {
        throw new Error("method must consume at least one token");
      }
      result = result1;
      tokens = tokens1;
      state = nextState || state;
    }
    return result;
  }

  protected groupInternal(
    result: ContentToken[],
    tokens: ContentToken[],
    rule: Rule,
    state: any,
  ): [ContentToken[], ContentToken[]] {
    let token = tokens[0];
    tokens = tokens.slice(1);
    if (token.type === "tag") {
      [token, tokens] = rule.group(token, tokens, state);
      const groups = token.groups.map(
        (group): GroupToken => ({
          ...group,
          contents: this.groupTokens(group.contents, rule, state),
        }),
      );
      token = { ...token, groups };
    }
    result.push(token);
    return [result, tokens];
  }

  protected groupTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: any = this.initialState,
  ): ContentToken[] {
    return this.runTokens(tokens, [], rule, state, this.groupInternal);
  }

  protected interpretInternal(
    lines: Line[],
    tokens: ContentToken[],
    rule: Rule,
    state: any,
  ): [Line[], ContentToken[]] {
    let token = tokens[0];
    if (token.type === "text") {
      if (token.newline && rule.type !== "inline") {
        lines.push({ data: { ...this.initial }, wrap: true });
      } else {
        let line = lines.pop() as Line;
        for (const [outputName, output] of Object.entries(line.data)) {
          line = {
            ...line,
            data: {
              ...line.data,
              [outputName]: rule.outputs[outputName].join(
                output,
                rule.outputs[outputName].text(token, state),
              ),
            },
          };
        }
        lines.push(line);
      }
    } else if (token.type === "tag") {
      const groups = token.groups.map(
        (group): GroupToken => ({
          ...group,
          data: this.interpretTokens(group.contents, rule, state),
        }),
      );
      token = { ...token, groups };
      let line =
        rule.type !== "inline"
          ? { data: { ...this.initial }, wrap: false }
          : (lines.pop() as Line);
      for (const [outputName, output] of Object.entries(line.data)) {
        line = {
          ...line,
          data: {
            ...line.data,
            [outputName]: rule.outputs[outputName].join(
              output,
              rule.outputs[outputName].tag(token, state),
            ),
          },
        };
      }
      lines.push(line);
      if (rule.type !== "inline") {
        lines.push({ data: { ...this.initial }, wrap: true });
      }
    } else {
      const neverToken: never = token;
      throw new Error("Unexpected token type");
    }
    return [lines, tokens.slice(1)];
  }

  protected interpretTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: any = this.initialState,
  ): any {
    const initial = [{ data: { ...this.initial }, wrap: true }];
    let lines = this.runTokens(
      tokens,
      initial,
      rule,
      state,
      this.interpretInternal,
    );

    if (!lines.length) {
      return {};
    }

    if (rule.type !== "inline") {
      lines = lines.map((line, i) =>
        Object.keys(line.data).reduce(
          (newLine, outputName) => ({
            ...newLine,
            data: {
              ...newLine.data,
              [outputName]: newLine.wrap
                ? rule.outputs[outputName].line(newLine.data[outputName], i)
                : newLine.data[outputName],
            },
          }),
          line,
        ),
      );
    }

    return lines.slice(1).reduce(
      (data, line) =>
        Object.keys(data).reduce(
          (newData, outputName) => ({
            ...newData,
            [outputName]: rule.outputs[outputName].join(
              newData[outputName],
              line.data[outputName],
            ),
          }),
          data,
        ),
      lines[0].data,
    );
  }
}

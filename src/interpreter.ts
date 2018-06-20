import { ContentToken, GroupToken, parse, TagToken, TextToken } from "./parser";
import * as defaults from "./rules/index";

// NOTE: can’t use Partial<Rule> b/c outputs and childRules needs to be partial too
export interface PartialRule {
  interpreter?: Interpreter;
  isBlock?: boolean;

  outputs?: { [outputName: string]: Partial<OutputBuilder<any>> };
  childRules?: PartialRuleMap;

  group?(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]];
  childState?(state: any, token: TagToken): any;
  textState?(state: any, token: TextToken): any;
  nextState?(state: any, token: TagToken): any;
}

export interface Rule {
  interpreter: Interpreter;
  isBlock: boolean;

  outputs: { [outputName: string]: OutputBuilder<any> };
  childRules: RuleMap;

  group(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]];
  childState(state: any, token: TagToken): any;
  textState(state: any, token: TextToken): any;
  nextState(state: any, token: TagToken): any;
}

export interface PartialRuleMap {
  [name: string]: PartialRule;
}

export interface RuleMap {
  [name: string]: Rule;
}

export interface RuleExtension {
  initial: any;
  defaultRule: PartialRule;
  rules: PartialRuleMap;
}

export interface OutputBuilder<T> {
  tag(token: TagToken, state: any): T;
  text(token: TextToken, state: any): T;
  // TODO: restrict line output
  line(output: T, i: number): T;
  join(output1: T, output2: T): T;
}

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
  return Object.keys(newRules).reduce(
    (rules, name) => ({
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
    }),
    oldRules,
  );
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
  // NOTE: we have to clone or output fns won’t be bound correctly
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

function prepareRules(rules: PartialRuleMap, defaultRule: Rule): RuleMap {
  return Object.entries(rules).reduce((preparedRules, [name, rule]) => {
    let completedRule = completeRule(rule, defaultRule);
    completedRule = bindOutputBuilders(completedRule);
    return { ...preparedRules, [name]: completedRule };
  }, {});
}

export default class Interpreter {
  public initial;

  public rules: RuleMap;
  public defaultRule: Rule = {
    interpreter: this,
    isBlock: false,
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
  public topLevelRule: Rule;

  protected unboundRules: PartialRuleMap;
  protected unboundDefaultRule: Rule;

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
    this.topLevelRule = bindOutputBuilders(
      cloneRule({
        ...this.unboundDefaultRule,
        isBlock: true,
      }),
    );
  }

  public getRule(name, state) {
    let rules = this.rules;
    for (const parent of state.namepath) {
      rules = { ...rules, ...rules[parent].childRules };
    }
    const rule = rules[name];
    if (rule == null) {
      return this.defaultRule;
    } else if (rule.isBlock && state.preventBlock) {
      return this.preventBlockRule;
    }
    return rule;
  }

  public parse(text: string) {
    const parseResult = parse(text);
    const tokens = this.groupTokens(parseResult.tokens);
    const result = this.interpretTokens(tokens);
    return {
      ...result,
      errors: [...parseResult.errors, ...result.errors],
    };
  }

  protected runTokens<R>(
    tokens: ContentToken[],
    rule,
    state,
    method: (
      result: R,
      token: ContentToken,
      tokens: ContentToken[],
      rule,
      state,
    ) => [R, ContentToken, ContentToken[]],
  ): R {
    state = state || { preventBlock: false, namepath: [] };
    let result: R;
    let token: ContentToken;
    [result, token, tokens] = method.call(
      this,
      null,
      null,
      tokens,
      rule,
      state,
    );
    while (tokens.length > 0) {
      token = tokens[0];
      tokens = tokens.slice(1);
      let childRule = rule;
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        childRule = this.getRule(token.name, state);
        state = childRule.nextState(state, token);
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
      [result, token, tokens] = method.call(
        this,
        result,
        token,
        tokens,
        childRule,
        state,
      );
    }
    return result;
  }

  protected groupInternal(
    result: ContentToken[],
    token: ContentToken,
    tokens: ContentToken[],
    rule: any,
    state: any,
  ): [ContentToken[], ContentToken, ContentToken[]] {
    if (result == null) {
      return [[], token, tokens];
    } else if (token.type === "tag") {
      state = rule.childState(state, token);
      [token, tokens] = rule.group(token, tokens, state);
      token = token as TagToken;
      const groups = token.groups.map(
        (group): GroupToken => ({
          ...group,
          contents: this.groupTokens(group.contents, rule, state),
        }),
      );
      token = { ...token, groups };
    }
    result.push(token);
    return [result, token, tokens];
  }

  protected groupTokens(tokens, rule?, state?): ContentToken[] {
    rule = rule || this.unboundDefaultRule;
    return this.runTokens(tokens, rule, state, this.groupInternal);
  }

  protected interpretInternal(
    lines,
    token: ContentToken,
    tokens: ContentToken[],
    rule,
    state,
  ): [any, ContentToken, ContentToken[]] {
    if (lines == null) {
      lines = [{ data: { ...this.initial }, wrap: true }];
    } else if (token.type === "text") {
      if (token.newline && rule.isBlock) {
        lines.push({ data: { ...this.initial }, wrap: true });
      } else {
        let line = lines.pop();
        line = {
          ...line,
          data: Object.entries(line.data).reduce(
            (data, [outputName, output]) => ({
              ...data,
              [outputName]: rule.outputs[outputName].join(
                output,
                rule.outputs[outputName].text(token, state),
              ),
            }),
            line.data,
          ),
        };
        lines.push(line);
      }
    } else if (token.type === "tag") {
      state = rule.childState(state, token);
      const groups = token.groups.map(
        (group): GroupToken => ({
          ...group,
          data: this.interpretTokens(group.contents, rule, state),
        }),
      );
      token = { ...token, groups };
      if (rule.isBlock) {
        lines.push({ data: { ...this.initial }, wrap: false });
      }
      let line = lines.pop();
      line = {
        ...line,
        data: Object.entries(line.data).reduce(
          (data, [outputName, output]) => ({
            ...data,
            [outputName]: rule.outputs[outputName].join(
              output,
              rule.outputs[outputName].tag(token, state),
            ),
          }),
          line.data,
        ),
      };
      lines.push(line);
      if (rule.isBlock) {
        lines.push({ data: { ...this.initial }, wrap: true });
      }
    }
    return [lines, token, tokens];
  }

  protected interpretTokens(
    tokens: ContentToken[],
    rule: Rule = this.topLevelRule,
    state?,
  ) {
    let lines = this.runTokens(tokens, rule, state, this.interpretInternal);
    if (rule.isBlock) {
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
      lines[0] ? lines[0].data : {},
    );
  }
}

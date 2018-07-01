import { cloneDeep, cloneDeepWith, merge } from "lodash";
import { createImplicitGroup } from "./builder";
import { parse } from "./parser";
import {
  ContentToken,
  Line,
  OutputBuilder,
  PartialRule,
  PartialRuleMap,
  Rule,
  RuleExtension,
  RuleMap,
  RuleState,
} from "./types";

const noop = () => undefined;
const noopOutputBuilder: OutputBuilder<undefined, undefined> = {
  tag: noop,
  text: noop,
  line: noop,
  join: noop,
};

function cloneRule(rule: Rule) {
  return cloneDeepWith(rule, (value) => {
    if (value instanceof Interpreter) {
      return value;
    }
  });
}

function bindOutputBuilders(rule: Rule) {
  rule = cloneRule(rule);
  for (const outputBuilder of Object.values(rule.outputs)) {
    for (const [name, method] of Object.entries(outputBuilder)) {
      if (typeof method === "function") {
        outputBuilder[name] = method.bind(rule);
      }
    }
  }
  if (rule.childRules) {
    for (const [name, childRule] of Object.entries(rule.childRules)) {
      rule.childRules[name] = bindOutputBuilders(childRule);
    }
  }
  return rule;
}

export default class Interpreter {
  public initial;

  public rules: RuleMap;
  public defaultRule: Rule;
  public preventBlockRule: Rule;
  public rootRule: Rule;
  public beginRule?: Rule;
  public endRule?: Rule;

  protected unboundRules: PartialRuleMap;
  protected unboundDefaultRule: Rule = {
    interpreter: this,
    type: "inline",
    consume() {
      return false;
    },
    rearrange(token) {
      return token;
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
    childRules: {},
    outputs: {},
  };

  protected initialState: RuleState = {
    preventBlock: false,
    path: [],
  };

  constructor(ruleExtensions: Array<Partial<RuleExtension>> = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({ initial, defaultRule, rules }: Partial<RuleExtension>): void {
    this.initial = { ...cloneDeep(this.initial), ...cloneDeep(initial) };
    this.unboundDefaultRule = this.completeRule(defaultRule);
    this.unboundRules = merge(this.unboundRules, rules);
    this.defaultRule = bindOutputBuilders(this.unboundDefaultRule);
    this.preventBlockRule = bindOutputBuilders(
      cloneRule(this.unboundDefaultRule),
    );
    this.rootRule = bindOutputBuilders(
      cloneRule({ ...this.unboundDefaultRule, type: "multiline" }),
    );
    this.rules = this.prepareRules(this.unboundRules);
  }

  public getRule(name, state): Rule {
    let rules = this.rules;
    for (const parent of state.path) {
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

  public interpret(text: string, state?: RuleState) {
    state = { ...state, ...this.initialState };
    const parseResult = parse(text);
    const tokens = this.groupTokens(parseResult.tokens, this.rootRule, state);
    const result = this.interpretTokens(tokens, this.rootRule, state);
    return {
      ...result,
      errors: [...parseResult.errors, ...(result.errors || [])],
    };
  }

  // TODO: maybe use runTokens here...
  public splitTokensWhere(
    tokens: ContentToken[],
    rule: Rule,
    state: RuleState,
    testFn: (ContentToken) => any,
  ) {
    const before: ContentToken[] = [];
    let beginCount = 0;
    let found = -1;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (beginCount <= 0 && testFn(token)) {
        found = i;
        break;
      } else {
        if (token.type === "text") {
          state = rule.textState(state, token);
        } else if (token.type === "tag") {
          const rule1 = this.getRule(token.name, state);
          if (this.beginRule != null && this.beginRule === rule1) {
            beginCount++;
          } else if (this.endRule != null && this.endRule === rule1) {
            beginCount = Math.max(0, beginCount - 1);
          }
          state = rule.nextState(state, token);
        }
        before.push(token);
      }
    }
    const after = found === -1 ? [] : tokens.slice(found);
    return [before, after];
  }

  // TODO: find a way to use lodash.merge instead
  protected completeRule(
    partialRule: PartialRule = {},
    baseRule: Rule = this.unboundDefaultRule,
  ): Rule {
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
        for (const [methodName, method] of Object.entries(
          partialOutputBuilder,
        )) {
          if (method !== undefined) {
            outputBuilder[methodName] = method;
          }
        }
        rule.outputs[outputName] = outputBuilder;
      }
    }
    if (partialRule.childRules) {
      for (const [name, childRule] of Object.entries(partialRule.childRules)) {
        rule.childRules[name] = this.completeRule(
          childRule,
          rule.childRules[name],
        );
      }
    }
    return rule;
  }

  protected prepareRules(rules: PartialRuleMap): RuleMap {
    let preparedRules = {};
    for (const [name, rule] of Object.entries(rules)) {
      const preparedRule = bindOutputBuilders(this.completeRule(rule));
      switch (preparedRule.type) {
        case "begin":
          this.beginRule = preparedRule;
          break;
        case "end":
          this.endRule = preparedRule;
          break;
      }
      preparedRules = {
        ...preparedRules,
        [name]: preparedRule,
      };
    }
    return preparedRules;
  }

  protected runTokens<R>(
    tokens: ContentToken[],
    initial: R,
    rule: Rule,
    state: RuleState,
    method: (
      result: R,
      tokens: ContentToken[],
      rule: Rule,
      state: RuleState,
    ) => [R, ContentToken[]],
  ): R {
    let result = initial;
    let token: ContentToken;
    while (tokens.length > 0) {
      token = tokens[0];
      let childRule: Rule | undefined;
      let childState: RuleState | undefined;
      let nextState: RuleState | undefined;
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
        throw new Error("Method must consume at least one token");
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
    state: RuleState,
  ): [ContentToken[], ContentToken[]] {
    let token = tokens[0];
    tokens = tokens.slice(1);
    if (token.type === "tag") {
      let consumed: ContentToken[];
      [consumed, tokens] = this.splitTokensWhere(
        tokens,
        rule,
        state,
        (t) => !rule.consume(t, state),
      );
      if (consumed.length) {
        token = {
          ...token,
          groups: [...token.groups, createImplicitGroup(consumed)],
        };
      }
      token = rule.rearrange(token, state);
      token = {
        ...token,
        groups: token.groups.map((group) => ({
          ...group,
          contents: this.groupTokens(group.contents, rule, state),
        })),
      };
    }
    result.push(token);
    return [result, tokens];
  }

  protected groupTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: RuleState = this.initialState,
  ): ContentToken[] {
    return this.runTokens(tokens, [], rule, state, this.groupInternal);
  }

  protected interpretInternal(
    lines: Line[],
    tokens: ContentToken[],
    rule: Rule,
    state: RuleState,
  ): [Line[], ContentToken[]] {
    let token = tokens[0];
    if (!lines.length) {
      throw new Error("Empty lines array passed to interpretInternal");
    }
    if (token.type === "text") {
      if (token.newline && rule.type !== "inline") {
        lines.push({ outputs: cloneDeep(this.initial), wrap: true });
      } else {
        let line = lines.pop() as Line;
        for (const [outputName, output] of Object.entries(line.outputs)) {
          line = {
            ...line,
            outputs: {
              ...line.outputs,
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
      const groups = token.groups.map((group) => ({
        ...group,
        outputs: this.interpretTokens(group.contents, rule, state),
      }));
      token = { ...token, groups };
      let line =
        rule.type !== "inline"
          ? { outputs: cloneDeep(this.initial), wrap: false }
          : (lines.pop() as Line);
      for (const [outputName, output] of Object.entries(line.outputs)) {
        line = {
          ...line,
          outputs: {
            ...line.outputs,
            [outputName]: rule.outputs[outputName].join(
              output,
              rule.outputs[outputName].tag(token, state),
            ),
          },
        };
      }
      lines.push(line);
      if (rule.type !== "inline") {
        lines.push({ outputs: { ...this.initial }, wrap: true });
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
    state: RuleState = this.initialState,
  ): any {
    const initial = [{ outputs: { ...this.initial }, wrap: true }];
    let lines = this.runTokens(
      tokens,
      initial,
      rule,
      state,
      this.interpretInternal,
    );

    if (!lines.length) {
      throw new Error("Empty lines array found in interpretTokens");
    }

    if (rule.type !== "inline") {
      lines = lines.map((line, i) =>
        Object.keys(line.outputs).reduce(
          (newLine, outputName) => ({
            ...newLine,
            outputs: {
              ...newLine.outputs,
              [outputName]: newLine.wrap
                ? rule.outputs[outputName].line(newLine.outputs[outputName], i)
                : newLine.outputs[outputName],
            },
          }),
          line,
        ),
      );
    }

    const outputs = lines.slice(1).reduce(
      (outputs, line) =>
        Object.keys(outputs).reduce(
          (newOutputs, outputName) => ({
            ...newOutputs,
            [outputName]: rule.outputs[outputName].join(
              newOutputs[outputName],
              line.outputs[outputName],
            ),
          }),
          outputs,
        ),
      lines[0].outputs,
    );
    return outputs;
  }
}

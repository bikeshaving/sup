import { cloneDeep, cloneDeepWith, merge, omit } from "lodash";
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
  TagToken,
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
    const [result] = this.interpretTokens(tokens, this.rootRule, state, state);
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
  }

  public splitTokensWhere(
    tokens: ContentToken[],
    rule: Rule,
    state: RuleState,
    testFn: (ContentToken) => any,
  ) {
    const before: ContentToken[] = [];
    let beginCount = 0;
    let found = -1;
    for (const [i, token] of tokens.entries()) {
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

  // TODO: Figure out if we need to align groupTokens with interpretTokens w/r/t parentState? Calling nextState is incorrect b/c the grouped tokens aren’t interpreted yet...
  protected groupTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: RuleState = this.initialState,
  ): ContentToken[] {
    const result: ContentToken[] = [];
    let token: ContentToken;
    while (tokens.length > 0) {
      token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        const childRule = this.getRule(token.name, state);
        let consumed: ContentToken[];
        [consumed, tokens] = this.splitTokensWhere(
          tokens,
          rule,
          state,
          (t) => !childRule.consume(t, state),
        );
        if (consumed.length) {
          token = {
            ...token,
            groups: [...token.groups, createImplicitGroup(consumed)],
          };
        }
        token = childRule.rearrange(token, state);
        token = {
          ...token,
          groups: token.groups.map((group) => ({
            ...group,
            contents: this.groupTokens(
              group.contents,
              childRule,
              childRule.childState(state, omit(token as TagToken, ["groups"])),
            ),
          })),
        };
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
      result.push(token);
    }
    return result;
  }

  protected interpretTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: RuleState = this.initialState,
    parentState: RuleState,
  ): [any, RuleState] {
    let lines: Line[] = [{ outputs: cloneDeep(this.initial), wrap: true }];

    for (let token of tokens) {
      if (token.type === "text") {
        state = rule.textState(state, token);
        if (token.newline && rule.type !== "inline") {
          lines.push({ outputs: cloneDeep(this.initial), wrap: true });
        } else {
          let line = lines.pop() as Line;
          for (const [outputName, output] of Object.entries(line.outputs)) {
            if (state.afterMain != null && state.afterMain[outputName]) {
              continue;
            }
            const outputBuilder = rule.outputs[outputName];
            line = {
              ...line,
              outputs: {
                ...line.outputs,
                [outputName]: outputBuilder.join(
                  output,
                  outputBuilder.text(token, state),
                ),
              },
            };
          }
          lines.push(line);
        }
      } else if (token.type === "tag") {
        const childRule = this.getRule(token.name, state);
        const { afterMain } = state;
        token = {
          ...token,
          groups: token.groups.map((group) => {
            let groupOutputs;
            // NOTE: THIS REASSIGNS "state" IN ABOVE SCOPE!!!
            [groupOutputs, state] = this.interpretTokens(
              group.contents,
              childRule,
              childRule.childState(state, token as TagToken),
              state,
            );
            return { ...group, outputs: groupOutputs };
          }),
        };
        let line =
          childRule.type !== "inline"
            ? { outputs: cloneDeep(this.initial), wrap: false }
            : (lines.pop() as Line);

        for (const [outputName, output] of Object.entries(line.outputs)) {
          if (afterMain != null && afterMain[outputName]) {
            continue;
          }
          const outputBuilder = childRule.outputs[outputName];
          line = {
            ...line,
            outputs: {
              ...line.outputs,
              [outputName]: outputBuilder.join(
                output,
                outputBuilder.tag(token, state),
              ),
            },
          };
        }
        if (childRule.type === "main") {
          lines = lines.map((prevLine) => {
            for (const outputName of Object.keys(this.initial)) {
              const { truncate } = childRule.outputs[outputName];
              if (truncate === "beforeMain" || truncate === "aroundMain") {
                prevLine = {
                  ...prevLine,
                  outputs: {
                    ...prevLine.outputs,
                    [outputName]: cloneDeep(this.initial[outputName]),
                  },
                };
              }
            }
            return prevLine;
          });
        }
        lines.push(line);
        if (childRule.type !== "inline") {
          lines.push({ outputs: cloneDeep(this.initial), wrap: true });
        }
        parentState = childRule.nextState(parentState, token);
        if (childRule.type === "main") {
          parentState = { ...parentState, afterMain: {} };
          for (const outputName of Object.keys(this.initial)) {
            const { truncate } = childRule.outputs[outputName];
            parentState.afterMain[outputName] =
              truncate === "aroundMain" || truncate === "afterMain";
          }
        }
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
    }

    const outputs = cloneDeep(this.initial);
    for (const [i, line] of lines.entries()) {
      for (const [outputName, lineOutput] of Object.entries(line.outputs)) {
        outputs[outputName] = rule.outputs[outputName].join(
          outputs[outputName],
          rule.type !== "inline" && line.wrap
            ? rule.outputs[outputName].line(lineOutput, i)
            : lineOutput,
        );
      }
    }
    return [outputs, parentState];
  }
}

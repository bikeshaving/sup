import { cloneDeep, cloneDeepWith, merge, omit } from "lodash";
import { createImplicitGroup } from "./factories";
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

  // TODO: figure out why RuleState typechecks :(
  public interpret(text: string, state?: RuleState) {
    const parseResult = parse(text);
    state = { ...state, ...this.initialState };
    const [result] = this.interpretTokens(
      parseResult.tokens,
      this.rootRule,
      state,
      state,
    );
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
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

  protected interpretTokens(
    tokens: ContentToken[],
    rule: Rule = this.rootRule,
    state: RuleState = this.initialState,
    parentState: RuleState,
  ): [Record<string, any>, RuleState] {
    let lines: Line[] = [
      { outputs: cloneDeep(this.initial), wrap: true, contents: [] },
    ];

    let token: ContentToken;
    while (tokens.length > 0) {
      if (!lines.length) {
        throw new Error("Empty lines array.");
      }
      [token, ...tokens] = tokens;
      if (token.type === "text") {
        state = rule.textState(state, token);
        let line = lines.pop() as Line;
        line = { ...line, contents: [...line.contents, token] };
        for (const [outputName, output] of Object.entries(line.outputs)) {
          if (
            state.truncate != null &&
            (state.truncate[outputName] === "afterMain" ||
              state.truncate[outputName] === "aroundMain")
          ) {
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
        if (token.newline && rule.type !== "inline") {
          lines.push({
            outputs: cloneDeep(this.initial),
            wrap: true,
            contents: [],
          });
        }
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
          const group = createImplicitGroup(consumed);
          token = { ...token, groups: [...token.groups, group] };
        }
        token = childRule.rearrange(token, state);
        // NOTE: state is modified in the line following this one so we need to store truncate in a variable here.
        const currentTruncate = state.truncate;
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
            ? { outputs: cloneDeep(this.initial), wrap: false, contents: [] }
            : (lines.pop() as Line);
        line = { ...line, contents: [...line.contents, token] };
        if (childRule.type === "revision") {
          const prevLines: Line[] = [];
          do {
            const prevLine = lines.pop();
            if (prevLine) {
              prevLines.unshift(prevLine);
            }
          } while (
            lines.length &&
            !prevLines[0].contents.some((t) => !!t.text.trim())
          );
          if (prevLines.length) {
            const prevLineContents = prevLines.reduce(
              (contents, prevLine) => contents.concat(prevLine.contents),
              [] as ContentToken[],
            );
            const prevLineOutputs = cloneDeep(this.initial);
            for (const [i, prevLine] of prevLines.entries()) {
              for (const [outputName, lineOutput] of Object.entries(
                prevLine.outputs,
              )) {
                const outputBuilder = rule.outputs[outputName];
                prevLineOutputs[outputName] = outputBuilder.join(
                  prevLineOutputs[outputName],
                  prevLine.wrap
                    ? outputBuilder.line(lineOutput, i)
                    : lineOutput,
                );
              }
            }
            const group = createImplicitGroup(
              prevLineContents,
              prevLineOutputs,
            );
            token = { ...token, groups: [group, ...token.groups] };
          }
        }
        for (const [outputName, output] of Object.entries(line.outputs)) {
          if (
            currentTruncate != null &&
            (currentTruncate[outputName] === "afterMain" ||
              currentTruncate[outputName] === "aroundMain")
          ) {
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
        if (state.truncate != null) {
          lines = lines.map((prevLine) => {
            for (const outputName of Object.keys(this.initial)) {
              if (
                state.truncate[outputName] === "beforeMain" ||
                state.truncate[outputName] === "aroundMain"
              ) {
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
          // NOTE: we have to prevent beforeMain from propagating past the root or tags after the main tag will erase the contents after the main tag.
          if (rule === this.rootRule) {
            const truncate = cloneDeep(state.truncate);
            for (const [outputName, truncateType] of Object.entries(
              state.truncate,
            )) {
              if (truncateType === "beforeMain") {
                truncate[outputName] = undefined;
              } else if (truncateType === "aroundMain") {
                truncate[outputName] = "afterMain";
              }
            }
            state = { ...state, truncate };
          }
        }
        parentState = childRule.nextState(parentState, token);
        if (childRule.type === "main") {
          parentState = { ...parentState, truncate: {} };
          for (const outputName of Object.keys(this.initial)) {
            parentState.truncate[outputName] =
              childRule.outputs[outputName].truncate;
          }
        }
        lines.push(line);
        if (childRule.type !== "inline") {
          lines.push({
            outputs: cloneDeep(this.initial),
            wrap: true,
            contents: [],
          });
        }
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
    }

    const outputs = cloneDeep(this.initial);
    for (const [i, line] of lines.entries()) {
      for (const [outputName, lineOutput] of Object.entries(line.outputs)) {
        const outputBuilder = rule.outputs[outputName];
        outputs[outputName] = outputBuilder.join(
          outputs[outputName],
          rule.type !== "inline" && line.wrap
            ? outputBuilder.line(lineOutput, i)
            : lineOutput,
        );
      }
    }
    return [outputs, parentState];
  }
}

import { cloneDeep, cloneDeepWith, merge, omit } from "lodash";
import { createImplicitGroup } from "./factories";
import { parse } from "./parser";
import {
  Block,
  ContentToken,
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
  block: noop,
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
  public invalidRule: Rule;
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
    midBlock: false,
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
    this.invalidRule = bindOutputBuilders(cloneRule(this.unboundDefaultRule));
    this.rootRule = bindOutputBuilders(
      cloneRule({ ...this.unboundDefaultRule, type: "multiblock" }),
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
    } else if (rule.type !== "inline" && state.midBlock) {
      return this.invalidRule;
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
    let blocks: Block[] = [
      { outputs: cloneDeep(this.initial), contents: [], rawContents: "" },
    ];

    let token: ContentToken;
    while (tokens.length > 0) {
      if (!blocks.length) {
        throw new Error("Empty blocks array.");
      }
      [token, ...tokens] = tokens;
      if (token.type === "text") {
        state = rule.textState(state, token);
        let block = blocks.pop() as Block;
        block = {
          ...block,
          contents: [...block.contents, token],
          rawContents: block.rawContents + token.text,
        };
        for (const [outputName, output] of Object.entries(block.outputs)) {
          if (
            state.truncate != null &&
            (state.truncate[outputName] === "afterMain" ||
              state.truncate[outputName] === "aroundMain")
          ) {
            continue;
          }
          const outputBuilder = rule.outputs[outputName];
          block = {
            ...block,
            outputs: {
              ...block.outputs,
              [outputName]: outputBuilder.join(
                output,
                outputBuilder.text(token, state),
              ),
            },
          };
        }
        blocks.push(block);
        if (token.newline && rule.type !== "inline") {
          blocks.push({
            outputs: cloneDeep(this.initial),
            contents: [],
            rawContents: "",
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
        // NOTE: state is modified as we interpret each group so we need to store truncate in a variable here.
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
        let block =
          childRule.type !== "inline"
            ? {
                outputs: cloneDeep(this.initial),
                name: token.name,
                contents: [],
              }
            : (blocks.pop() as Block);
        block = {
          ...block,
          contents: [...block.contents, token],
          rawContents: block.contents + token.text,
        };
        if (childRule.type === "revision") {
          const prevBlocks: Block[] = [];
          do {
            const prevBlock = blocks.pop();
            if (prevBlock) {
              prevBlocks.unshift(prevBlock);
            }
          } while (blocks.length && !prevBlocks[0].rawContents.trim());
          if (prevBlocks.length) {
            const prevBlockContents = prevBlocks.reduce(
              (contents, prevBlock) => contents.concat(prevBlock.contents),
              [] as ContentToken[],
            );
            const prevBlockOutputs = cloneDeep(this.initial);
            for (const [i, prevBlock] of prevBlocks.entries()) {
              for (const [outputName, prevBlockOutput] of Object.entries(
                prevBlock.outputs,
              )) {
                const outputBuilder = rule.outputs[outputName];
                prevBlockOutputs[outputName] = outputBuilder.join(
                  prevBlockOutputs[outputName],
                  !prevBlock.name
                    ? outputBuilder.block(prevBlock, i)
                    : prevBlockOutput,
                );
              }
            }
            const group = createImplicitGroup(
              prevBlockContents,
              prevBlockOutputs,
            );
            token = { ...token, groups: [group, ...token.groups] };
          }
        }
        for (const [outputName, output] of Object.entries(block.outputs)) {
          if (
            currentTruncate != null &&
            (currentTruncate[outputName] === "afterMain" ||
              currentTruncate[outputName] === "aroundMain")
          ) {
            continue;
          }
          const outputBuilder = childRule.outputs[outputName];
          block = {
            ...block,
            outputs: {
              ...block.outputs,
              [outputName]: outputBuilder.join(
                output,
                outputBuilder.tag(token, state),
              ),
            },
          };
        }
        if (state.truncate != null) {
          blocks = blocks.map((prevBlock) => {
            for (const outputName of Object.keys(this.initial)) {
              if (
                state.truncate[outputName] === "beforeMain" ||
                state.truncate[outputName] === "aroundMain"
              ) {
                prevBlock = {
                  ...prevBlock,
                  outputs: {
                    ...prevBlock.outputs,
                    [outputName]: cloneDeep(this.initial[outputName]),
                  },
                };
              }
            }
            return prevBlock;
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
        blocks.push(block);
        if (childRule.type !== "inline") {
          blocks.push({
            outputs: cloneDeep(this.initial),
            contents: [],
            rawContents: "",
          });
        }
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
    }

    const outputs = cloneDeep(this.initial);
    for (const [i, block] of blocks.entries()) {
      for (const [outputName, blockOutput] of Object.entries(block.outputs)) {
        const outputBuilder = rule.outputs[outputName];
        outputs[outputName] = outputBuilder.join(
          outputs[outputName],
          rule.type !== "inline" && !block.name
            ? outputBuilder.block(block, i)
            : blockOutput,
        );
      }
    }
    return [outputs, parentState];
  }
}

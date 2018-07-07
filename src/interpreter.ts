import { cloneDeep, cloneDeepWith, merge } from "lodash";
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
  TextToken,
} from "./types";

const noop = () => undefined;
const noopOutputBuilder: OutputBuilder<undefined, undefined> = {
  tag: noop,
  text: noop,
  block: noop,
  join: noop,
};

function cloneRule(rule: Rule): Rule {
  return cloneDeepWith(rule, (value) => {
    if (value instanceof Interpreter) {
      return value;
    }
  });
}

function bindOutputBuilders(rule: Rule): Rule {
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
    } else if (rule.type === "main" && state.path > 1) {
      return this.invalidRule;
    }
    return rule;
  }

  public splitTokens(
    rule: Rule,
    tokens: ContentToken[],
    state: RuleState,
    predicate: (ContentToken) => any,
  ): [ContentToken[], ContentToken[]] {
    const before: ContentToken[] = [];
    let beginCount = 0;
    let found = -1;
    for (const [i, token] of tokens.entries()) {
      if (beginCount <= 0 && predicate(token)) {
        found = i;
        break;
      } else {
        if (token.type === "text") {
          state = rule.textState(state, token);
        } else if (token.type === "tag") {
          const rule1 = this.getRule(token.name, state);
          if (rule1.type === "begin") {
            beginCount++;
          } else if (rule1.type === "end") {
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
  public interpret(text: string, state?: RuleState): Record<string, any> {
    const parseResult = parse(text);
    state = { ...state, ...this.initialState };
    const [result] = this.interpretTokens(
      this.rootRule,
      parseResult.tokens,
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
      preparedRules = {
        ...preparedRules,
        [name]: preparedRule,
      };
    }
    return preparedRules;
  }

  protected interpretTokens(
    rule: Rule = this.rootRule,
    tokens: ContentToken[],
    state: RuleState,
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
      /* istanbul ignore else */
      if (token.type === "text") {
        [blocks, state] = this.interpretTextToken(rule, token, blocks, state);
      } else if (token.type === "tag") {
        const childRule = this.getRule(token.name, state);
        [tokens, blocks, state] = this.interpretTagToken(
          childRule,
          token,
          tokens,
          blocks,
          state,
        );
        // NOTE: we have to prevent beforeMain from propagating past the root or tags after the main tag will erase the contents after the main tag.
        if (rule === this.rootRule && state.truncate != null) {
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
        parentState = childRule.nextState(parentState, token);
        if (childRule.type === "main") {
          parentState = { ...parentState, truncate: {} };
          for (const outputName of Object.keys(this.initial)) {
            parentState.truncate[outputName] =
              childRule.outputs[outputName].truncate;
          }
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
          rule.type !== "inline" ? outputBuilder.block(block, i) : blockOutput,
        );
      }
    }
    return [outputs, parentState];
  }

  protected interpretTextToken(
    rule: Rule,
    token: TextToken,
    blocks: Block[],
    state: RuleState,
  ): [Block[], RuleState] {
    let block = blocks.pop() as Block;
    block = {
      ...block,
      contents: [...block.contents, token],
      rawContents: block.rawContents + token.text,
    };
    for (const [outputName, output] of Object.entries(block.outputs)) {
      if (
        state.truncate != null &&
        ["aroundMain", "afterMain"].includes(state.truncate[outputName])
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
    state = rule.textState(state, token);
    return [blocks, state];
  }

  protected interpretTagToken(
    rule: Rule,
    token: TagToken,
    tokens: ContentToken[],
    blocks: Block[],
    state: RuleState,
  ): [ContentToken[], Block[], RuleState] {
    [token, tokens] = this.group(rule, token, tokens, state);
    // NOTE: state is modified as we interpret each group so we need to store truncate in a variable here.
    const currentTruncate = state.truncate;
    token = {
      ...token,
      groups: token.groups.map((group) => {
        let outputs;
        // NOTE: THIS REASSIGNS "state" IN ABOVE SCOPE!!!
        [outputs, state] = this.interpretTokens(
          rule,
          group.contents,
          rule.childState(state, token),
          state,
        );
        return { ...group, outputs };
      }),
    };
    let block =
      rule.type !== "inline"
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
    if (rule.type === "revision") {
      [token, blocks] = this.revise(rule, token, blocks);
    }
    if (state.truncate != null) {
      blocks = blocks.map((prevBlock) => {
        for (const outputName of Object.keys(this.initial)) {
          if (
            ["beforeMain", "aroundMain"].includes(state.truncate[outputName])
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
    }
    for (const [outputName, output] of Object.entries(block.outputs)) {
      if (
        currentTruncate != null &&
        ["aroundMain", "afterMain"].includes(currentTruncate[outputName])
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
            outputBuilder.tag(token, state),
          ),
        },
      };
    }
    if (state.truncate != null) {
      blocks = blocks.map((prevBlock) => {
        for (const outputName of Object.keys(this.initial)) {
          if (
            ["beforeMain", "aroundMain"].includes(state.truncate[outputName])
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
    }
    blocks.push(block);
    if (rule.type !== "inline") {
      blocks.push({
        outputs: cloneDeep(this.initial),
        contents: [],
        rawContents: "",
      });
    }
    return [tokens, blocks, state];
  }

  protected group(
    rule: Rule,
    token: TagToken,
    tokens: ContentToken[],
    state: RuleState,
  ): [TagToken, ContentToken[]] {
    let consumed: ContentToken[];
    [consumed, tokens] = this.splitTokens(
      rule,
      tokens,
      state,
      (t) => !rule.consume(t, state),
    );
    if (consumed.length) {
      const group = createImplicitGroup(consumed);
      token = { ...token, groups: [...token.groups, group] };
    }
    token = rule.rearrange(token, state);
    return [token, tokens];
  }

  protected revise(
    rule: Rule,
    token: TagToken,
    blocks: Block[],
  ): [TagToken, Block[]] {
    const prevBlocks: Block[] = [];
    do {
      const prevBlock = blocks.pop();
      if (prevBlock) {
        prevBlocks.unshift(prevBlock);
      }
    } while (blocks.length && !prevBlocks[0].rawContents.trim());
    if (prevBlocks.length) {
      const contents = prevBlocks.reduce(
        (contents1, block) => contents1.concat(block.contents),
        [] as ContentToken[],
      );
      const outputs = cloneDeep(this.initial);
      for (const [i, prevBlock] of prevBlocks.entries()) {
        for (const [outputName, prevBlockOutput] of Object.entries(
          prevBlock.outputs,
        )) {
          const outputBuilder = rule.outputs[outputName];
          outputs[outputName] = outputBuilder.join(
            outputs[outputName],
            !prevBlock.name
              ? outputBuilder.block(prevBlock, i)
              : prevBlockOutput,
          );
        }
      }
      const group = createImplicitGroup(contents, outputs);
      token = { ...token, groups: [group, ...token.groups] };
    }
    return [token, blocks];
  }
}

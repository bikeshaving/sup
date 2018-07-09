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
const noopOutputBuilder: OutputBuilder<void, void> = {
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

export default class Interpreter {
  public initial;

  public rules: RuleMap = {};
  /* istanbul ignore next */
  public defaultRule: Rule = {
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
  public invalidRule: Rule;
  public rootRule: Rule;

  protected readonly initialState: RuleState = {
    midBlock: false,
    path: [],
  };

  constructor(ruleExtensions: Array<Partial<RuleExtension>> = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({ initial, defaultRule, rules }: Partial<RuleExtension>): void {
    this.initial = { ...cloneDeep(this.initial), ...cloneDeep(initial) };
    this.defaultRule = this.completeRule(defaultRule);
    this.invalidRule = cloneRule(this.defaultRule);
    this.rootRule = { ...cloneRule(this.defaultRule), type: "multiblock" };
    this.rules = this.prepareRules(merge(this.rules, rules));
  }

  public getRule(name: string, state: RuleState): Rule {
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

  public splitTokensWith(
    rule: Rule,
    tokens: ContentToken[],
    state: RuleState,
    predicate: (
      prev: ContentToken | undefined,
      next: ContentToken,
      state: RuleState,
    ) => boolean,
  ): [ContentToken[], ContentToken[]] {
    let beginCount = 0;
    let split = -1;
    for (const [i, token] of tokens.entries()) {
      if (beginCount <= 0 && !predicate(tokens[i - 1], token, state)) {
        split = i;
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
          state = rule1.nextState(state, token);
        }
      }
    }
    if (split === -1) {
      return [tokens, []];
    }
    return [tokens.slice(0, split), tokens.slice(split)];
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
    baseRule: Rule = this.defaultRule,
    state: RuleState = this.initialState,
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
          this.getRule(name, state),
          { ...state, path: [...state.path, name] },
        );
      }
    }
    return rule;
  }

  protected prepareRules(rules: PartialRuleMap): RuleMap {
    let preparedRules = {};
    for (const [name, rule] of Object.entries(rules)) {
      preparedRules = { ...preparedRules, [name]: this.completeRule(rule) };
    }
    return preparedRules;
  }

  protected interpretTokens(
    rule: Rule = this.rootRule,
    tokens: ContentToken[],
    parentState: RuleState,
    state: RuleState,
  ): [Record<string, any>, RuleState, RuleState] {
    let blocks: Block[] = [
      { outputs: cloneDeep(this.initial), contents: [], rawContents: "" },
    ];

    let token: ContentToken;
    while (tokens.length > 0) {
      /* istanbul ignore if */
      if (!blocks.length) {
        throw new Error("Empty blocks array.");
      }
      [token, ...tokens] = tokens;
      /* istanbul ignore else */
      if (token.type === "text") {
        blocks = this.interpretTextToken(rule, token, blocks, state);
        parentState = rule.textState(parentState, token);
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        const childRule = this.getRule(token.name, state);
        [token, tokens] = this.group(childRule, token, tokens, state);
        [blocks, parentState, state] = this.interpretTagToken(
          childRule,
          token,
          blocks,
          parentState,
          state,
        );
        parentState = childRule.nextState(parentState, token);
        state = childRule.nextState(state, token);
        // NOTE: we have to prevent beforeMain from propagating past the root or tags after the main tag will erase the contents after the main tag.
        if (rule === this.rootRule && state.truncate != null) {
          let truncate = state.truncate;
          for (const [outputName, truncateType] of Object.entries(truncate)) {
            if (truncateType === "beforeMain") {
              truncate = { ...truncate, [outputName]: undefined };
            } else if (truncateType === "aroundMain") {
              truncate = { ...truncate, [outputName]: "afterMain" };
            }
          }
          state = { ...state, truncate };
        }
      } else {
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
    }

    const outputs = this.joinBlocks(rule, blocks);
    return [outputs, parentState, state];
  }

  protected interpretTextToken(
    rule: Rule,
    token: TextToken,
    blocks: Block[],
    state: RuleState,
  ): Block[] {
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
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.text.call(rule, token, state),
          ),
        },
      };
    }
    blocks.push(block);
    if (token.newline && ["multiblock", "main"].includes(rule.type)) {
      blocks.push({
        outputs: cloneDeep(this.initial),
        contents: [],
        rawContents: "",
      });
    }
    return blocks;
  }

  protected interpretTagToken(
    rule: Rule,
    token: TagToken,
    blocks: Block[],
    parentState: RuleState,
    state: RuleState,
  ): [Block[], RuleState, RuleState] {
    // NOTE: state is modified as we interpret each group so we need to store truncate in a variable here.
    const currentTruncate = state.truncate;
    token = {
      ...token,
      groups: token.groups.map((group) => {
        let outputs;
        // NOTE: THIS REASSIGNS "state" IN ABOVE SCOPE!!!
        [outputs, parentState, state] = this.interpretTokens(
          rule,
          group.contents,
          parentState,
          rule.childState(state, token),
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
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.tag.call(rule, token, state),
          ),
        },
      };
    }
    blocks.push(block);
    if (rule.type !== "inline") {
      blocks.push({
        outputs: cloneDeep(this.initial),
        contents: [],
        rawContents: "",
      });
    }
    return [blocks, parentState, state];
  }

  protected group(
    rule: Rule,
    token: TagToken,
    tokens: ContentToken[],
    state: RuleState,
  ): [TagToken, ContentToken[]] {
    let consumed: ContentToken[];
    [consumed, tokens] = this.splitTokensWith(
      rule,
      tokens,
      state,
      rule.consume.bind(rule),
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
      const outputs = this.joinBlocks(rule, prevBlocks);
      const group = createImplicitGroup(contents, outputs);
      token = { ...token, groups: [group, ...token.groups] };
    }
    return [token, blocks];
  }

  protected joinBlocks(rule: Rule, blocks: Block[]): Record<string, any> {
    const outputs = cloneDeep(this.initial);
    for (const [i, block] of blocks.entries()) {
      for (const [outputName, output] of Object.entries(block.outputs)) {
        const outputBuilder = rule.outputs[outputName];
        outputs[outputName] = outputBuilder.join.call(
          rule,
          outputs[outputName],
          rule.type !== "inline"
            ? outputBuilder.block.call(rule, block, i)
            : output,
        );
      }
    }
    return outputs;
  }
}

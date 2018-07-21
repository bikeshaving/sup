import { clone, cloneDeep, cloneDeepWith, merge } from "lodash";
import { createImplicitGroup } from "./factories";
import { parse } from "./parser";
import {
  AbstractInterpreter,
  AbstractPartialRule,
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
  TextToken,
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

export default class Interpreter implements AbstractInterpreter {
  public initial;

  public rules: RuleMap = {};
  /* istanbul ignore next */
  public defaultRule: Rule = {
    interpreter: this,
    type: "default",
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
    midline: false,
    path: [],
  };

  constructor(ruleExtensions: Array<Partial<RuleExtension>> = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({ initial, defaultRule, rules }: Partial<RuleExtension>): void {
    this.initial = merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.invalidRule = cloneRule(this.defaultRule);
    this.rootRule = { ...cloneRule(this.defaultRule), type: "multiline" };
    this.rules = this.prepareRules(merge(this.rules, rules));
  }

  public getRule(name: string, state: RuleState): Rule {
    let rules = this.rules;
    // NOTE: not adding a null check b/c if rules[parent] is undefined something went wrong somewhere (probably state?).
    for (const parent of state.path) {
      rules = { ...rules, ...rules[parent].childRules };
    }
    const rule = rules[name];
    if (rule == null) {
      return this.defaultRule;
    } else if (rule.type !== "inline" && state.midline) {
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
    const [result] = this.interpretTokens(this.rootRule, parseResult.tokens, [
      state,
    ]);
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
  }

  // TODO: find a way to use lodash.merge instead
  protected completeRule(
    partialRule: AbstractPartialRule = {},
    baseRule: Rule = this.defaultRule,
    state: RuleState = this.initialState,
  ): Rule {
    const rule = cloneRule(baseRule);
    for (const [key, value] of Object.entries(partialRule)) {
      if (value !== undefined) {
        switch (key) {
          case "outputs":
            for (const [outputName, partialOutputBuilder] of Object.entries(
              value,
            )) {
              const outputBuilder = rule.outputs[outputName]
                ? clone(rule.outputs[outputName])
                : clone(noopOutputBuilder);
              for (const [methodName, method] of Object.entries(
                partialOutputBuilder,
              )) {
                if (method !== undefined) {
                  outputBuilder[methodName] = method;
                }
              }
              rule.outputs[outputName] = outputBuilder;
            }
            break;
          case "childRules":
            for (const [name, childRule] of Object.entries(value)) {
              rule.childRules[name] = this.completeRule(
                childRule,
                this.getRule(name, state),
                { ...state, path: [...state.path, name] },
              );
            }
            break;
          default:
            rule[key] = value;
            break;
        }
      }
    }
    return rule;
  }

  protected prepareRules(rules: PartialRuleMap): RuleMap {
    let preparedRules = {};
    for (const [name, rule] of Object.entries(rules)) {
      preparedRules = {
        ...preparedRules,
        [name]: this.completeRule(rule),
      };
    }
    return preparedRules;
  }

  protected interpretTokens(
    rule: Rule = this.rootRule,
    tokens: ContentToken[],
    scope: RuleState[],
  ): [Record<string, any>, RuleState[]] {
    let lines: Line[] = [
      { outputs: cloneDeep(this.initial), contents: [], rawContents: "" },
    ];

    let token: ContentToken;
    while (tokens.length > 0) {
      /* istanbul ignore if */
      if (!lines.length) {
        throw new Error("Empty lines array.");
      }
      [token, ...tokens] = tokens;
      /* istanbul ignore else */
      const state = scope[scope.length - 1];
      if (token.type === "text") {
        lines = this.interpretTextToken(rule, token, lines, state);
        scope = this.textScope(rule, scope, token);
      } else if (token.type === "tag") {
        const childRule = this.getRule(token.name, state);
        [token, tokens] = this.group(childRule, token, tokens, state);
        [lines, scope] = this.interpretTagToken(childRule, token, lines, scope);
        scope = this.nextScope(childRule, scope, token);
        // NOTE: we have to prevent beforeMain from propagating past the root or tags after the main tag will erase the contents after the main tag.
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
        const neverToken: never = token;
        throw new Error("Unexpected token type");
      }
    }

    const outputs = this.joinLines(rule, lines);
    return [outputs, scope];
  }

  protected textScope(rule: Rule, scope: RuleState[], token: TextToken) {
    return scope.map((state) => rule.textState(state, token));
  }

  protected nextScope(rule: Rule, scope: RuleState[], token: TagToken) {
    return scope.map((state) => rule.nextState(state, token));
  }

  protected addChildScope(rule: Rule, scope: RuleState[], token: TagToken) {
    const state = scope[scope.length - 1];
    return [...scope, rule.childState(state, token)];
  }

  protected interpretTextToken(
    rule: Rule,
    token: TextToken,
    lines: Line[],
    state: RuleState,
  ): Line[] {
    let line = lines.pop() as Line;
    line = {
      ...line,
      contents: [...line.contents, token],
      rawContents: line.rawContents + token.text,
    };
    for (const [outputName, output] of Object.entries(line.outputs)) {
      if (
        state.truncate != null &&
        ["aroundMain", "afterMain"].includes(state.truncate[outputName])
      ) {
        continue;
      }
      const outputBuilder = rule.outputs[outputName];
      line = {
        ...line,
        outputs: {
          ...line.outputs,
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.text.call(rule, token, state),
          ),
        },
      };
    }
    lines.push(line);
    if (token.newline && ["multiline", "main"].includes(rule.type)) {
      lines.push({
        outputs: cloneDeep(this.initial),
        contents: [],
        rawContents: "",
      });
    }
    return lines;
  }

  protected interpretTagToken(
    rule: Rule,
    token: TagToken,
    lines: Line[],
    scope: RuleState[],
  ): [Line[], RuleState[]] {
    // NOTE: state is modified as we interpret each group so we need to store truncate in a variable here.
    scope = this.addChildScope(rule, scope, token);
    let state = scope[scope.length - 1];
    const initialTruncate = state.truncate;
    token = {
      ...token,
      groups: token.groups.map((group) => {
        let outputs;
        // NOTE: THIS REASSIGNS "state" IN ABOVE SCOPE!!!
        [outputs, scope] = this.interpretTokens(rule, group.contents, scope);
        state = scope[scope.length - 1];
        return { ...group, outputs };
      }),
    };
    let line =
      ["default", "inline"].includes(rule.type)
        ? (lines.pop() as Line)
        : {
            outputs: cloneDeep(this.initial),
            name: token.name,
            contents: [],
          };
    line = {
      ...line,
      contents: [...line.contents, token],
      rawContents: line.contents + token.text,
    };
    if (rule.type === "revision") {
      [token, lines] = this.revise(rule, token, lines);
    }
    if (state.truncate != null) {
      lines = lines.map((prevLine) => {
        for (const outputName of Object.keys(this.initial)) {
          if (
            ["beforeMain", "aroundMain"].includes(state.truncate[outputName])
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
    }
    for (const [outputName, output] of Object.entries(line.outputs)) {
      if (
        initialTruncate != null &&
        ["aroundMain", "afterMain"].includes(initialTruncate[outputName])
      ) {
        continue;
      }
      const outputBuilder = rule.outputs[outputName];
      line = {
        ...line,
        outputs: {
          ...line.outputs,
          [outputName]: outputBuilder.join.call(
            rule,
            output,
            outputBuilder.tag.call(rule, token, state),
          ),
        },
      };
    }
    lines.push(line);
    if (!["default", "inline"].includes(rule.type)) {
      lines.push({
        outputs: cloneDeep(this.initial),
        contents: [],
        rawContents: "",
      });
    }
    return [lines, scope.slice(0, -1)];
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
    lines: Line[],
  ): [TagToken, Line[]] {
    const prevLines: Line[] = [];
    do {
      const prevLine = lines.pop();
      if (prevLine) {
        prevLines.unshift(prevLine);
      }
    } while (lines.length && !prevLines[0].rawContents.trim());
    if (prevLines.length) {
      const contents = prevLines.reduce(
        (contents1, line) => contents1.concat(line.contents),
        [] as ContentToken[],
      );
      const outputs = this.joinLines(rule, prevLines);
      const group = createImplicitGroup(contents, outputs);
      token = { ...token, groups: [group, ...token.groups] };
    }
    return [token, lines];
  }

  protected joinLines(rule: Rule, lines: Line[]): Record<string, any> {
    const outputs = cloneDeep(this.initial);
    for (const [i, line] of lines.entries()) {
      for (const [outputName, output] of Object.entries(line.outputs)) {
        const outputBuilder = rule.outputs[outputName];
        outputs[outputName] = outputBuilder.join.call(
          rule,
          outputs[outputName],
          ["default", "inline"].includes(rule.type)
            ? output
            : outputBuilder.line.call(rule, line, i),
        );
      }
    }
    return outputs;
  }
}

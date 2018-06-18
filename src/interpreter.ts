import { ContentToken, parse, TagToken, TextToken } from "./parser";
import * as defaults from "./rules/index";

export interface OutputBuilder<T> {
  tag(token: TagToken, state: any): T;
  text(token: TextToken, state: any): T;
  line(output: T, i: number): T;
  join(output1: T, output2: T): T;
}

export interface Rule {
  defaultRule?: Rule;
  preventBlockRule?: Rule;
  isBlock?: boolean;
  outputs: { [outputName: string]: OutputBuilder<any> };
  group(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]];
  childState(state: any): any;
  textState(state: any): any;
  nextState(state: any): any;
}

function mergeRules(oldRules = {}, newRules = {}) {
  return Object.keys(newRules).reduce(
    (rules, name) => ({
      ...rules,
      [name]: {
        ...oldRules[name],
        ...newRules[name],
        childRules: mergeRules(
          oldRules[name] && oldRules[name].childRules,
          newRules[name] && newRules[name].childRules,
        ),
      },
    }),
    oldRules,
  );
}

function cloneRule(rule, outputs) {
  return outputs.reduce(
    (clonedRule, output) => ({
      ...clonedRule,
      [output]: { ...rule[output] },
    }),
    { ...rule },
  );
}

function bindOutputMethods(rule, outputs) {
  // NOTE: we have to deep clone or output fns won’t be bound correctly
  rule = cloneRule(rule, outputs);
  for (const key of outputs) {
    const output = rule[key];
    for (const method of Object.keys(output)) {
      if (typeof output[method] === "function") {
        output[method] = output[method].bind(rule);
      }
    }
  }
  return rule;
}

function prepareRules(rules, defaultRule, outputs) {
  return Object.entries(rules).reduce((prepared, [name, nextRule]) => {
    let rule = {
      ...defaultRule,
      ...nextRule,
      defaultRule,
    };
    rule = outputs.reduce(
      (merged, output) => ({
        ...merged,
        [output]: { ...defaultRule[output], ...rule[output] },
      }),
      rule,
    );
    rule = bindOutputMethods(rule, outputs);
    if (rule.childRules) {
      rule = {
        ...rule,
        childRules: prepareRules(rule.childRules, defaultRule, outputs),
      };
    }
    return { ...prepared, [name]: rule };
  }, {});
}

function addToLine(line, addend, rule, method, ...args) {
  return {
    ...line,
    data: Object.keys(line.data).reduce(
      (data, key) => ({
        ...data,
        [key]: rule[key].join(data[key], rule[key][method](addend, ...args)),
      }),
      line.data,
    ),
  };
}

function joinLines(lines, rule) {
  if (rule.isBlock) {
    lines = lines.map((line, i) =>
      Object.keys(line.data).reduce(
        (newLine, key) => ({
          ...newLine,
          data: { ...newLine.data, [key]: rule[key].line(newLine, i) },
        }),
        line,
      ),
    );
  }
  return lines.slice(1).reduce(
    (data, line) =>
      Object.keys(data).reduce(
        (newData, key) => ({
          ...newData,
          [key]: rule[key].join(newData[key], line.data[key]),
        }),
        data,
      ),
    lines[0] ? lines[0].data : {},
  );
}

export default class Interpreter {
  public initial;

  public rules;
  public defaultRule;
  public preventBlockRule;

  protected unboundRules = {};
  protected unboundDefaultRule = {};
  protected unboundPreventBlockRule = {};

  constructor(
    options: {
      defaultRule?: object;
      rules?: object;
      initial?: any;
    } = {},
  ) {
    this.extend({
      defaultRule: options.defaultRule || defaults.defaultRule,
      rules: options.rules || defaults.rules,
      initial: options.initial || defaults.initial,
    });
  }

  public extend({ defaultRule, rules, initial }): void {
    this.initial = { ...this.initial, ...initial };
    this.unboundDefaultRule = {
      ...this.unboundDefaultRule,
      ...defaultRule,
      interpreter: this,
    };
    this.unboundPreventBlockRule = {
      ...this.unboundDefaultRule,
    };
    this.unboundRules = mergeRules(this.unboundRules, rules);
    const outputs = Object.keys(this.initial);
    this.rules = prepareRules(
      this.unboundRules,
      this.unboundDefaultRule,
      outputs,
    );
    this.defaultRule = bindOutputMethods(this.unboundDefaultRule, outputs);
    this.preventBlockRule = bindOutputMethods(
      this.unboundPreventBlockRule,
      outputs,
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
    tokens,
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
    let result;
    let token;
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
        throw new Error(`Unexpected token type: ${token.type}`);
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
      const groups = token.groups.map((group) => ({
        ...group,
        contents: this.groupTokens(group.contents, rule, state),
      }));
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
        lines.push(addToLine(lines.pop(), token, rule, "text", state));
      }
    } else if (token.type === "tag") {
      state = rule.childState(state, token);
      const groups = token.groups.map((group) => ({
        ...group,
        data: this.interpretTokens(group.contents, rule, state),
      }));
      token = { ...token, groups };
      if (rule.isBlock) {
        lines.push({ data: { ...this.initial }, wrap: false });
      }
      lines.push(addToLine(lines.pop(), token, rule, "tag", state));
      if (rule.isBlock) {
        lines.push({ data: { ...this.initial }, wrap: true });
      }
    }
    return [lines, token, tokens];
  }

  protected interpretTokens(tokens: ContentToken[], rule?, state?) {
    rule = rule || { ...this.unboundDefaultRule, isBlock: true };
    const lines = this.runTokens(tokens, rule, state, this.interpretInternal);
    return joinLines(lines, rule);
  }
}

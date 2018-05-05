import { parse } from "./parser";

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
  for (let key of outputs) {
    const output = rule[key];
    for (let method of Object.keys(output)) {
      if (typeof output[method] === "function") {
        output[method] = output[method].bind(rule);
      }
    }
  }
  return rule;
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
        (line, key) => ({
          ...line,
          data: { ...line.data, [key]: rule[key].line(line, i) },
        }),
        line,
      ),
    );
  }
  return lines.slice(1).reduce(
    (data, line) =>
      Object.keys(data).reduce(
        (data, key) => ({
          ...data,
          [key]: rule[key].join(data[key], line.data[key]),
        }),
        data,
      ),
    lines[0] ? lines[0].data : {},
  );
}

import { rules, defaultRule } from "./rules";
const initial = {
  text: "",
  html: "",
  errors: [],
};

export default class Interpreter {
  constructor(options = {}) {
    this.extend({
      defaultRule: options.defaultRule || defaultRule,
      rules: options.rules || rules,
      initial: options.initial || initial,
    });
  }

  extend({ defaultRule, rules, initial }) {
    this.initial = { ...this.initial, ...initial };
    this.defaultRule = {
      ...this.defaultRule,
      ...defaultRule,
      isDefaultRule: true,
    };
    this.preventBlockRule = {
      ...this.defaultRule,
      isPreventBlockRule: true,
    };
    const outputs = Object.keys(this.initial);
    this.defaultRule = bindOutputMethods(this.defaultRule, outputs);
    this.preventBlockRule = bindOutputMethods(this.preventBlockRule, outputs);
    rules = mergeRules(this.rules, rules);
    this.rules = this._prepareRules(rules, this.defaultRule, outputs);
  }

  _prepareRules(rules, defaultRule, outputs) {
    return Object.entries(rules).reduce((prepared, [name, rule]) => {
      rule = { ...defaultRule, ...rule, defaultRule, isDefaultRule: false };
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
          childRules: this._prepareRules(rule.childRules, defaultRule, outputs),
        };
      }
      return { ...prepared, [name]: rule };
    }, {});
  }

  getRule(name, state) {
    let rules = this.rules;
    for (let parent of state.namepath) {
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

  _runTokens(tokens, rule, state, fn) {
    state = state || { preventBlock: false, namepath: [] };
    let result;
    let token;
    [result, token, tokens] = fn(null, null, tokens, rule, state);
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
      [result, token, tokens] = fn(result, token, tokens, childRule, state);
    }
    return result;
  }

  _group = (result, token, tokens, rule, state) => {
    if (result == null) {
      return [[], token, tokens];
    } else if (token.type === "tag") {
      state = rule.childState(state, token);
      [token, tokens] = rule.group(token, tokens, this, state);
      const groups = token.groups.map((group) => ({
        ...group,
        contents: this.groupTokens(group.contents, rule, state),
      }));
      token = { ...token, groups };
    }
    result.push(token);
    return [result, token, tokens];
  };

  groupTokens(tokens, rule, state) {
    rule = rule || this.defaultRule;
    return this._runTokens(tokens, rule, state, this._group);
  }

  _interpret = (lines, token, tokens, rule, state) => {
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
  };

  interpretTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, isBlock: true };
    const lines = this._runTokens(tokens, rule, state, this._interpret);
    return joinLines(lines, rule);
  }

  parse(text) {
    const parseResult = parse(text);
    let result = this.groupTokens(parseResult.tokens);
    result = this.interpretTokens(result);
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
  }
}

import { parse } from "./parser";

function bindMethods(rule, keys) {
  for (let key of keys) {
    const output = rule[key];
    for (let method of Object.keys(output)) {
      if (typeof output[method] === "function") {
        output[method] = output[method].bind(rule);
      }
    }
  }
  return rule;
}

function prepareRules(rules, defaultRule, outputs) {
  return Object.keys(rules).reduce((prepared, name) => {
    let rule = rules[name];
    rule = outputs.reduce(
      (merged, output) => ({
        ...merged,
        [output]: { ...defaultRule[output], ...rule[output] },
      }),
      { ...defaultRule, ...rule, defaultRule },
    );
    rule = bindMethods(rule, outputs);
    if (rule.childRules) {
      rule = {
        ...rule,
        childRules: prepareRules(rule.childRules, defaultRule, outputs),
      };
    }
    return { ...prepared, [name]: rule };
  }, rules);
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
    lines = lines.map((line, i) => {
      return Object.keys(line.data).reduce(
        (line, key) => ({
          ...line,
          data: { ...line.data, [key]: rule[key].line(line, i) },
        }),
        line,
      );
    });
  }
  return lines.slice(1).reduce((data, line) => {
    return Object.keys(data).reduce(
      (data, key) => ({
        ...data,
        [key]: rule[key].join(data[key], line.data[key]),
      }),
      data,
    );
  }, lines[0] ? lines[0].data : {});
}

import { rules, defaultRule } from "./rules";
const initial = {
  text: "",
  html: "",
  errors: [],
};

export default class Interpreter {
  constructor(options = {}) {
    this.defaultRule = options.defaultRule || defaultRule;
    this.initial = options.initial || initial;
    this.rules = options.rules || rules;
    this._rules = prepareRules(
      this.rules,
      this.defaultRule,
      Object.keys(this.initial),
    );
  }

  getRule(name, namepath) {
    let rules = this._rules;
    for (let parent of namepath) {
      rules = { ...rules, ...rules[parent].childRules };
    }
    return rules[name] || this.defaultRule;
  }

  mergeRules(rules, defaultRule, initial) {
    this.initial = { ...this.initial, ...initial };
    this.defaultRule = { ...this.defaultRule, ...defaultRule };

    function mergeRules(oldRules, newRules) {
      return Object.keys(newRules || {}).reduce(
        (rules, name) => ({
          ...rules,
          [name]: {
            ...oldRules[name],
            ...newRules[name],
            childRules: mergeRules(
              oldRules[name].childRules,
              newRules[name].childRules,
            ),
          },
        }),
        oldRules,
      );
    }
    this.rules = mergeRules(this.rules, rules);
    this._rules = prepareRules(
      this.rules,
      this.defaultRule,
      Object.keys(this.initial),
    );
  }

  _runTokens(tokens, rule, state, fn) {
    fn = fn.bind(this);
    // TODO: childState call goes here with null for token
    state = state || { preventBlock: false, namepath: [] };
    let result;
    let token;
    [result, token, tokens] = fn(null, null, tokens, rule, state);
    while (tokens.length > 0) {
      token = tokens[0];
      tokens = tokens.slice(1);
      let childRule = rule;
      if (token.type === "tag") {
        childRule = this.getRule(token.name, state.namepath);
        if (childRule.isBlock && !(rule.isBlock && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
      }
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        state = childRule.nextState(state, token);
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
      [result, token, tokens] = fn(result, token, tokens, childRule, state);
    }
    return result;
  }

  _group(result, token, tokens, rule, state) {
    if (result == null) {
      return [[], token, tokens];
    } else if (token.type === "tag") {
      state = rule.childState(state, token);
      [token, tokens] = rule.group(token, tokens, this, state);
      const groups = token.groups.map((group) => ({
        ...group,
        contents: this.groupTokens(
          group.contents,
          rule,
          rule.childState(state, token),
        ),
      }));
      token = { ...token, groups };
    }
    result.push(token);
    return [result, token, tokens];
  }

  groupTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, isBlock: true };
    return this._runTokens(tokens, rule, state, this._group);
  }

  _interpret(lines, token, tokens, rule, state) {
    if (lines == null) {
      lines = [{ data: { ...this.initial }, wrap: true }];
    } else if (token.type === "text") {
      if (token.newline) {
        if (rule.isBlock) {
          lines.push({ data: { ...this.initial }, wrap: true });
        } else {
          lines.push(addToLine(lines.pop(), token, rule, "text", state));
        }
      } else {
        lines.push(addToLine(lines.pop(), token, rule, "text", state));
      }
    } else if (token.type === "tag") {
      const groups = token.groups.map((group) => ({
        ...group,
        data: this.interpretTokens(
          group.contents,
          rule,
          rule.childState(state, token),
        ),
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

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
  if (rule.block) {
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
    return {
      ...prepared,
      [name]: rule,
    };
  }, rules);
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
    this.rules = prepareRules(
      options.rules || rules,
      this.defaultRule,
      Object.keys(this.initial),
    );
  }

  getRule(name, namepath) {
    let rules = this.rules;
    for (let parent of namepath) {
      rules = { ...rules, ...rules[parent].childRules };
    }
    return rules[name] || this.defaultRule;
  }

  // TODO: reduce duplication with interpretTokens
  groupTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, block: true };
    state = state || {
      preventBlock: false,
      namepath: [],
    };
    const grouped = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name, state.namepath);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        [token, tokens] = childRule.group(token, tokens, this, state);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            contents: this.groupTokens(
              group.contents,
              childRule,
              childRule.childState(state, token),
            ),
          })),
        };
        state = childRule.nextState(state, token);
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
      grouped.push(token);
    }
    return grouped;
  }

  interpretTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, block: true };
    // TODO: maybe we could always call rule.childState at the top?
    state = state || {
      preventBlock: false,
      namepath: [],
    };
    const lines = [{ data: { ...this.initial }, wrap: true }];
    for (let token of tokens) {
      if (token.type === "text") {
        if (token.newline) {
          if (rule.block) {
            lines.push({ data: { ...this.initial }, wrap: true });
          } else {
            lines.push(addToLine(lines.pop(), token, rule, "text", state));
          }
        } else {
          lines.push(addToLine(lines.pop(), token, rule, "text", state));
        }
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name, state.namepath);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            data: this.interpretTokens(
              group.contents,
              childRule,
              childRule.childState(state, token),
            ),
          })),
        };
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: false });
        }
        lines.push(addToLine(lines.pop(), token, childRule, "tag", state));
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: true });
        }
        state = childRule.nextState(state, token);
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
    }
    return joinLines(lines, rule);
  }

  parse(text) {
    const parseResult = parse(text);
    const result = this.interpretTokens(this.groupTokens(parseResult.tokens));
    return {
      ...result,
      errors: parseResult.errors.concat(result.errors || []),
    };
  }

  addOutputFormat(rules, defaultRule, initial) {
    this.initial = { ...this.initial, ...initial };
    this.defaultRule = { ...this.defaultRule, ...defaultRule };
    this.rules = Object.keys(rules).reduce(
      (currentRules, ruleName) => ({
        ...currentRules,
        [ruleName]: { ...currentRules[ruleName], ...rules[ruleName] },
      }),
      this.rules,
    );
  }
}

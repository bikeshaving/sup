import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

function bindMethods(rule, keys) {
  for (let key of keys) {
    const domain = rule[key];
    for (let method of Object.keys(domain)) {
      if (typeof domain[method] === "function") {
        domain[method] = domain[method].bind(rule);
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

const initial = {
  text: "",
  html: "",
  errors: [],
};

export default class Interpreter {
  constructor(options = {}) {
    this.defaultRule = options.defaultRule || defaultRule;
    this.ruleStack = [options.rules || rules];
    this.initial = options.initial || initial;
  }

  getRule(ruleName) {
    // TODO: cache this
    let i = this.ruleStack.length - 1;
    while (i > -1) {
      const rules = this.ruleStack[i];
      const rule = rules[ruleName];
      if (rule != null) {
        const merged = Object.keys(this.initial).reduce(
          (merged, key) => ({
            ...merged,
            [key]: { ...this.defaultRule[key], ...rule[key] },
          }),
          { ...this.defaultRule, ...rule, defaultRule: this.defaultRule },
        );
        return bindMethods(merged, Object.keys(this.initial));
      }
      i--;
    }
    return bindMethods(
      { ...this.defaultRule, defaultRule: this.defaultRule },
      Object.keys(this.initial),
    );
  }

  // TODO: reduce duplication with interpretTokens
  groupTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, block: true };
    state = state || { preventBlock: false };
    const grouped = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        state = rule.textState(state, token);
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        [token, tokens] = childRule.group(token, tokens, this, state);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            contents: this.groupTokens(
              group.contents,
              childRule,
              childRule.childState(state),
            ),
          })),
        };
        this.ruleStack.pop();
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
    state = state || { preventBlock: false };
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
        let childRule = this.getRule(token.name);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            data: this.interpretTokens(
              group.contents,
              childRule,
              childRule.childState(state),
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
        this.ruleStack.pop();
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
}

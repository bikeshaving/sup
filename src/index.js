import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

function isNewline(text) {
  return /^(\r\n|\r|\n)$/.test(text);
}

function addToLine(line, addend, rule, method) {
  return {
    ...line,
    data: Object.keys(line.data).reduce(
      (data, key) => ({
        ...data,
        [key]: rule[key].join(data[key], rule[key][method](addend)),
      }),
      line.data,
    ),
  };
}

function joinLines(lines, rule) {
  if (rule.block) {
    lines = lines.map(line => {
      line = Object.keys(line.data).reduce(
        (line, key) => ({
          ...line,
          data: { ...line.data, [key]: rule[key].line(line) },
        }),
        line,
      );
      return line;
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
};

export class Interpreter {
  constructor(options = {}) {
    this.defaultRule = options.defaultRule || defaultRule;
    this.ruleStack = [options.rules || rules];
    this.initial = options.initial || initial;
  }

  getRule(ruleName) {
    let i = this.ruleStack.length - 1;
    while (i > -1) {
      const rules = this.ruleStack[i];
      const rule = rules[ruleName];
      if (rule != null) {
        return Object.keys(this.initial).reduce(
          (merged, key) => ({
            ...merged,
            [key]: { ...this.defaultRule[key], ...rule[key] },
          }),
          { ...this.defaultRule, ...rule },
        );
        return merged;
      }
      i--;
    }
    return this.defaultRule;
  }

  // TODO: delete
  group(tokens, state = { startLine: true }) {
    const grouped = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        if (isNewline(token.text)) {
          state = { ...state, startLine: true };
        } else if (token.text.trim()) {
          state = { ...state, startLine: false };
        }
      } else if (token.type === "tag") {
        const rule = this.getRule(token.name);
        if (state.startLine) {
          this.ruleStack.push(rule.rules || {});
          [token, tokens] = rule.group(token, tokens, this);
          state = rule.state(state);
          token = {
            ...token,
            groups: token.groups.map(group => ({
              ...group,
              contents: this.group(group.contents),
            })),
          };
          this.ruleStack.pop();
        }
      }
      grouped.push(token);
    }
    return grouped;
  }

  interpretTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, block: true };
    state = state || { startLine: true };
    const lines = [{ data: { ...this.initial }, wrap: true }];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        if (isNewline(token.text)) {
          if (rule.block) {
            lines.push({ data: { ...this.initial }, wrap: true });
          } else {
            lines.push(addToLine(lines.pop(), token.text, rule, "text"));
          }
          state = { ...state, startLine: true };
        } else if (token.text.trim()) {
          lines.push(addToLine(lines.pop(), token.text, rule, "text"));
          state = { ...state, startLine: false };
        }
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !(rule.block && state.startLine)) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        [token, tokens] = childRule.group(token, tokens, this);
        state = childRule.state(state);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            ...this.interpretTokens(group.contents, childRule, state),
          })),
        };
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: false });
        }
        lines.push(addToLine(lines.pop(), token, childRule, "tag"));
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: true });
        }
        this.ruleStack.pop();
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
    }
    return joinLines(lines, rule);
  }
}

// TODO: delete
export function interpret(text) {
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.interpretTokens(tokens);
}

// TODO: delete
export function parseHtml(text) {
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.interpretTokens(tokens).html;
}

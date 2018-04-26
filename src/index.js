import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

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
      }
      i--;
    }
    return this.defaultRule;
  }

  // TODO: reduce duplication with interpretTokens
  groupTokens(tokens, rule, state = {}) {
    rule = rule || { ...this.defaultRule, block: true };
    state = { ...state, preventBlock: false };
    const grouped = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "text") {
        if (token.newline) {
          state = { ...state, preventBlock: false };
        } else {
          state = {
            ...state,
            preventBlock: token.text.trim() || state.preventBlock,
          };
        }
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        [token, tokens] = childRule.group(token, tokens, this);
        state = childRule.state(state);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            contents: this.groupTokens(group.contents, childRule, state),
          })),
        };
        this.ruleStack.pop();
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
      grouped.push(token);
    }
    return grouped;
  }

  interpretTokens(tokens, rule, state) {
    rule = rule || { ...this.defaultRule, block: true };
    // call childState fn here?
    // state = rule.childState(state);
    state = state || { preventBlock: false };
    const lines = [{ data: { ...this.initial }, wrap: true }];
    for (let token of tokens) {
      if (token.type === "text") {
        if (token.newline) {
          if (rule.block) {
            lines.push({ data: { ...this.initial }, wrap: true });
          } else {
            lines.push(addToLine(lines.pop(), token, rule, "text"));
          }
          state = { ...state, preventBlock: false };
        } else {
          lines.push(addToLine(lines.pop(), token, rule, "text"));
          state = {
            ...state,
            preventBlock: token.text.trim() || state.preventBlock,
          };
        }
        // possible generic textState call from rule?
        // state = rule.textState(state, token);
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !(rule.block && !state.preventBlock)) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        // split up into childState and tagState call?
        // move childRule state calls to child?
        state = childRule.state(state);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            // TODO: put all of this under it’s own key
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
        // should we put nextState here?
        // state = rule.tagState(state, token);
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
    }
    return joinLines(lines, rule);
  }

  parse(text) {
    const parseResult = parse(text);
    return this.interpretTokens(this.groupTokens(parseResult.tokens), null, {
      errors: parseResult.errors,
    });
  }
}

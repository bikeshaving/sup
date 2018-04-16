import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

function joinLines(lines, rule, initial) {
  if (rule.block) {
    lines = lines.map(line => {
      for (let method of Object.keys(line.data)) {
        line = {
          ...line,
          data: { ...line.data, [method]: rule[method].line(line) },
        };
      }
      return line;
    });
  }
  if (!lines.length) {
    return { ...initial };
  }
  return lines.slice(1).reduce((result, line) => {
    for (let method of Object.keys(line.data)) {
      result = {
        ...result,
        [method]: rule[method].join(result[method], line.data[method]),
      };
    }
    return result;
  }, lines[0].data);
}

const initial = {
  text: "",
  html: "",
};

export class Interpreter {
  constructor() {
    // TODO: pass in this stuff
    this.defaultRule = defaultRule;
    this.ruleStack = [rules];
    this.initial = initial;
  }

  getRule(ruleName) {
    let i = this.ruleStack.length - 1;
    while (i > -1) {
      const rules = this.ruleStack[i];
      const rule = rules[ruleName];
      if (rule != null) {
        let merged = { ...this.defaultRule, ...rule };
        for (let method of Object.keys(this.initial)) {
          merged = {
            ...merged,
            [method]: { ...this.defaultRule[method], ...rule[method] },
          };
        }
        return merged;
      }
      i--;
    }
    return this.defaultRule;
  }

  group(tokens) {
    const grouped = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "tag") {
        const rule = this.getRule(token.name);
        this.ruleStack.push(rule.rules || {});
        [token, tokens] = rule.group(token, tokens, this);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            contents: this.group(group.contents),
          })),
        };
        this.ruleStack.pop();
      }
      grouped.push(token);
    }
    return grouped;
  }

  interpret(tokens, rule) {
    rule = rule || { ...this.defaultRule, block: true };
    const lines = [{ data: { ...this.initial }, wrap: true }];
    let blockable = rule.block;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type === "text") {
        if (/^(\r\n|\r|\n)$/.test(token.text)) {
          if (rule.block) {
            lines.push({ data: { ...this.initial }, wrap: true });
          } else {
            let line = lines.pop();
            // TODO: dry this
            line = {
              ...line,
              data: Object.keys(line.data).reduce(
                (data, method) => ({
                  ...data,
                  [method]: rule[method].join(
                    data[method],
                    rule[method].text(token.text),
                  ),
                }),
                line.data,
              ),
            };
            lines.push(line);
          }
          blockable = rule.block;
        } else if (token.text.trim()) {
          let line = lines.pop();
          // TODO: dry this
          line = {
            ...line,
            data: Object.keys(line.data).reduce(
              (data, method) => ({
                ...data,
                [method]: rule[method].join(
                  data[method],
                  rule[method].text(token.text),
                ),
              }),
              line.data,
            ),
          };
          lines.push(line);
          blockable = blockable && !token.text.trim();
        }
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !blockable) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: false });
        }
        const groups = token.groups.map(group => ({
          ...group,
          ...this.interpret(group.contents, childRule),
        }));
        let line = lines.pop();
        // TODO: dry this
        line = {
          ...line,
          data: Object.keys(line.data).reduce(
            (data, method) => ({
              ...data,
              [method]: childRule[method].join(
                data[method],
                childRule[method].tag(groups),
              ),
            }),
            line.data,
          ),
        };
        lines.push(line);
        this.ruleStack.pop();
        if (childRule.block) {
          lines.push({ data: { ...this.initial }, wrap: true });
        }
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
    }
    return joinLines(lines, rule, this.initial);
  }
}

export function interpret(text) {
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.interpret(interpreter.group(tokens));
}

export function parseHtml(text) {
  // global.poop = text;
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.interpret(interpreter.group(tokens)).html;
}

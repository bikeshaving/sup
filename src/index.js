import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

function replaceLast(arr, replaceFn = a => a) {
  return arr.slice(0, -1).concat([replaceFn(arr[arr.length - 1])]);
}

function joinLines(lines, rule) {
  const methods = ["text", "html"];
  if (rule.block) {
    lines = lines.map(line => {
      for (let method of methods) {
        line = { ...line, [method]: rule[method].line(line) };
      }
      return line;
    });
  }
  return lines.reduce((result, line) => {
    for (let method of methods) {
      result = {
        ...result,
        [method]: rule[method].join(result[method], line[method])
      };
    }
    return result;
  });
}

// Interpreter
export class Interpreter {
  constructor() {
    this.defaultRule = defaultRule;
    this.ruleStack = [rules];
    this.initial = {
      text: "",
      html: "",
      wrap: true
    };
  }

  // NOTE(BRIAN): WHY ARE YOU IMPLEMENTING INHERITANCE
  getRule(ruleName) {
    let i = this.ruleStack.length - 1;
    while (i > -1) {
      const rules = this.ruleStack[i];
      const rule = rules[ruleName];
      if (rule != null) {
        let merged = { ...this.defaultRule, ...rule };
        for (let method of ["text", "html"]) {
          merged = {
            ...merged,
            [method]: { ...this.defaultRule[method], ...rule[method] }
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
            contents: this.group(group.contents)
          }))
        };
        this.ruleStack.pop();
      }
      grouped.push(token);
    }
    return grouped;
  }

  interpret(tokens, rule) {
    rule = rule || { ...this.defaultRule, block: true };
    let lines = [this.initial];
    let blockable = rule.block;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type === "text") {
        if (/^(\r\n|\r|\n)$/.test(token.text)) {
          if (rule.block) {
            lines = lines.concat([{ ...this.initial, wrap: true }]);
          } else {
            lines = replaceLast(lines, line => ({
              ...line,
              // TODO: abstract
              text: rule.text.join(line.text, token.text),
              html: rule.html.join(line.html, token.text)
            }));
          }
          blockable = rule.block;
        } else if (token.text.trim()) {
          lines = replaceLast(lines, line => ({
            ...line,
            // TODO: abstract
            text: rule.text.join(line.text, token.text),
            html: rule.html.join(line.html, token.text)
          }));
          blockable = blockable && !token.text.trim();
        }
      } else if (token.type === "tag") {
        let childRule = this.getRule(token.name);
        if (childRule.block && !blockable) {
          childRule = this.defaultRule;
        }
        this.ruleStack.push(childRule.rules || {});
        if (childRule.block) {
          lines = lines.concat([{ ...this.initial, wrap: false }]);
        }
        const groups = token.groups.map(group => ({
          ...group,
          ...this.interpret(group.contents, childRule)
        }));
        lines = replaceLast(lines, line => ({
          ...line,
          text: childRule.text.join(line.text, childRule.text.tag(groups)),
          html: childRule.html.join(line.html, childRule.html.tag(groups))
        }));
        this.ruleStack.pop();
        if (childRule.block) {
          lines = lines.concat([{ ...this.initial, wrap: true }]);
        }
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
    }
    return joinLines(lines, rule);
  }
}

export function parseHtml(text) {
  // global.poop = text;
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.interpret(interpreter.group(tokens)).html;
}

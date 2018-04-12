import { parse } from "./parser";
import { rules, defaultRule } from "./rules";

function isNewline(t) {
  return /^(\r\n|\r|\n)$/.test(t);
}

function createHtmlAttrs(obj) {
  if (obj != null) {
    return Object.entries(obj).reduce((attrs, [k, v]) => {
      return v ? attrs + `${k}="${v.replace('"', "&quot;")}"` : attrs;
    }, "");
  }
  return "";
}

function createHtml(tag, attrs, children) {
  attrs = createHtmlAttrs(attrs);
  return `<${tag}${attrs ? " " : ""}${attrs}>${children}</${tag}>`;
}

function clearLine(stack) {
  if (stack.some(state => state.line.trim())) {
    return stack.map((state, i) => {
      let line = state.line.trim();
      if (line) {
        const parents = stack
          .slice(0, i + 1)
          .filter(state => state.rule.split && state.rule.tag != null)
          .sort((a, b) => (a.rule.block ? 1 : b.rule.block ? -1 : 0));
        line = parents.reduce(
          (line, state) => createHtml(state.rule.tag, state.rule.attrs, line),
          line
        );
        if (
          state.rule.lineTag != null &&
          parents.every(state => !state.rule.block)
        ) {
          // TODO: This is wrong (a\\begin{i}b\\begin{b}c\n => 3 lines of html).
          line = createHtml(state.rule.lineTag, null, line);
        }
        return {
          ...state,
          html: state.html + line,
          line: ""
        };
      }
      return { ...state, line };
    });
  }
  return stack;
}

function combineLastTwoElements(arr, combineFn = (a, b) => a + b) {
  if (arr.length < 2) {
    return arr;
  }
  return arr
    .slice(0, -2)
    .concat([combineFn(arr[arr.length - 2], arr[arr.length - 1])]);
}

function replaceLast(arr, replaceFn = a => a) {
  return arr.slice(0, -1).concat([replaceFn(arr[arr.length - 1])]);
}

// Interpreter
export class Interpreter {
  static defaultRule = defaultRule;

  constructor() {
    this.defaultRule = this.constructor.defaultRule;
    this.ruleStack = [rules];
  }

  // NOTE(BRIAN): WHY ARE YOU IMPLEMENTING INHERITANCE
  getRule(ruleName) {
    let i = this.ruleStack.length - 1;
    while (i > -1) {
      const rules = this.ruleStack[i];
      const rule = rules[ruleName];
      if (rule != null) {
        return { ...this.defaultRule, ...rule };
      }
      i--;
    }
    return this.defaultRule;
  }

  group(tokens) {
    const groupedTokens = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "tag") {
        const groupRule = this.getRule(token.name);
        this.ruleStack.push(groupRule.rules || {});
        [token, tokens] = groupRule.group(token, tokens, this);
        token = {
          ...token,
          groups: token.groups.map(group => ({
            ...group,
            contents: this.group(group.contents)
          }))
        };
        this.ruleStack.pop();
      }
      groupedTokens.push(token);
    }
    return groupedTokens;
  }

  // TODO: replace this
  text(tokens, state) {
    const topLevelCall = state == null;
    state = state || {
      text: "",
      endDocument: false
    };
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      let textRule;
      switch (token.type) {
        case "text":
          if (!state.endDocument) {
            state = { ...state, text: state.text + token.text };
          }
          break;
        case "tag":
          textRule = this.getRule(token.name);
          state = textRule.text(token, state, this);
          break;
        default:
          throw new Error(`unexpected token type: ${token.type}`);
      }
    }
    return topLevelCall ? state.text : state;
  }

  html(tokens, stack) {
    const topLevelCall = stack == null;
    if (topLevelCall) {
      const initialState = {
        html: "",
        line: "",
        rule: this.defaultRule
      };
      stack = [initialState];
    }
    for (let i = 0; i < tokens.length; i++) {
      const state = stack[stack.length - 1];
      const token = tokens[i];
      // console.log(global.poop ? "\x1b[31m" + JSON.stringify(global.poop.slice(0, token.position.start ? token.position.start.offset : 0) + "^" + global.poop.slice(token.position.start ? token.position.start.offset : 0)) + "\x1b[0m" : "");
      // console.log(JSON.stringify((token.name && "\\" + token.name) || token.text), stack);
      if (token.type === "text") {
        if (isNewline(token.text)) {
          stack = clearLine(stack);
        } else if (token.text.trim()) {
          stack = replaceLast(stack, state => ({
            ...state,
            line: state.line + token.text
          }));
        }
      } else if (token.type === "tag") {
        let rule = this.getRule(token.name);
        if (rule.block) {
          stack = clearLine(stack);
        }
        this.ruleStack.push(rule.rules || {});
        rule = { ...rule, attrs: rule.getAttrs(token, stack, this) };
        stack = stack.concat([{ ...state, html: "", line: "", rule }]);
        token.groups = token.groups.map(g => {
          return { ...g, html: this.html(g.contents, stack) };
        });
        stack = rule.html(token, stack, this);
        stack = combineLastTwoElements(stack, (parent, child) => ({
          ...parent,
          html: parent.html + child.html,
          line: parent.line + child.line
        }));
        this.ruleStack.pop();
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
      // console.log(JSON.stringify((token.name && "\\" + token.name) || token.text), stack);
    }
    let state = stack[stack.length - 1];
    if (state.rule.tag != null) {
      // TODO: is this correct?
      if (state.rule.block && (!state.rule.split || state.line.trim())) {
        state = {
          ...state,
          html: createHtml(
            state.rule.tag,
            state.rule.attrs,
            state.html + state.line.trim()
          ),
          line: ""
        };
      } else if (state.line.trim()) {
        state = {
          ...state,
          line: createHtml(state.rule.tag, state.rule.attrs, state.line.trim())
        };
      }
      stack = replaceLast(stack, () => state);
    }
    if (topLevelCall) {
      stack = clearLine(stack);
      state = stack[0];
      return state.html + state.line;
    }
    return stack;
  }
}

export function parseHtml(text) {
  // global.poop = text;
  const interpreter = new Interpreter();
  const tokens = parse(text);
  return interpreter.html(interpreter.group(tokens));
}

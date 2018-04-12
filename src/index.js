import { parse } from "./parser";
export { parse };

function removeLeadingWhitespace(contents) {
  let first = contents[0];
  if (first.type === "text") {
    first = {
      ...first,
      text: first.text.replace(/^\s/, "")
    };
    return [first].concat(contents.slice(1));
  }
  return contents;
}

function splitTokensBeforeWhere(tokens, fn) {
  const before = [];
  let beginCount = 0;
  let found = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (beginCount <= 0 && fn(token)) {
      found = i;
      break;
    } else {
      if (token.name === "begin") {
        beginCount++;
      } else if (token.name === "end") {
        beginCount = Math.max(0, beginCount - 1);
      }
      before.push(token);
    }
  }
  const after = found === -1 ? [] : tokens.slice(found);
  return [before, after];
}

function makeImplicitGroup(contents) {
  const start = contents[0].position && contents[0].position.start;
  const end =
    contents[contents.length - 1].position &&
    contents[contents.length - 1].position.end;
  return {
    type: "group",
    implicit: true,
    contents,
    position: { start, end }
  };
}

function makeImplicitTag(tagName, groups, position = {}) {
  return {
    type: "tag",
    name: tagName,
    implicit: true,
    groups,
    position
  };
}

function isNewline(t) {
  return /^(\r\n|\r|\n)$/.test(t);
}

// RULES
// TODO: reduce html code repetition

const beginRule = {
  group(tag, tokens, interpreter) {
    [tag, tokens] = interpreter.defaultRule.group(tag, tokens, interpreter);
    const tagName = tag.groups[0]
      ? interpreter.text(tag.groups[0].contents).trim()
      : "";
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === "end"
    );
    let childGroups = tag.groups.slice(1);
    if (contents.length) {
      childGroups = childGroups.concat([makeImplicitGroup(contents)]);
    }
    const childTag = makeImplicitTag(
      tagName,
      childGroups,
      tag.groups[0] ? tag.groups[0].position : null
    );
    const group = makeImplicitGroup([childTag]);
    tag = { ...tag, groups: tag.groups.slice(0, 1).concat([group]) };
    // NOTE: return childTag and not tag to elide begin completely?
    return [tag, tokens1];
  },
  html(tag, state, interpreter) {
    return interpreter.html(tag.groups[tag.groups.length - 1].contents, state);
  }
};

const endRule = {
  html(tag, stack) {
    return stack;
  }
};

const documentRule = {
  tag: null,
  split: false,
  block: true,
  text(tag, state, interpreter) {
    state = interpreter.defaultRule.text(tag, state, interpreter);
    return { ...state, endDocument: true };
  }
};

const h1Rule = {
  tag: "h1",
  lineTag: null,
  block: true
};

const h2Rule = {
  tag: "h2",
  lineTag: null,
  block: true
};

const strongRule = {
  tag: "strong"
};

const emphRule = {
  tag: "em"
};

const strikeRule = {
  tag: "strike"
};

const linkRule = {
  tag: "a",
  getAttrs(tag, state, interpreter) {
    const href = tag.groups[0]
      ? interpreter.text(tag.groups[0].contents).trim()
      : "";
    return { href };
  }
};

const dashRule = {
  tag: "li",
  block: true,
  split: false,
  group(tag, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === "-"
    );
    const group = makeImplicitGroup(contents);
    tag = { ...tag, groups: tag.groups.concat([group]) };
    return [tag, tokens1];
  }
};

const stepsRule = {
  tag: "ol",
  block: true,
  split: false,
  rules: {
    "-": dashRule
  }
};

const pointsRule = {
  tag: "ul",
  block: true,
  split: false,
  rules: {
    "-": dashRule
  }
};

const blockquoteRule = {
  tag: "blockquote",
  split: false,
  block: true
};

const codeRule = {
  tag: "code"
};

const codeblockRule = {
  tag: "pre",
  lineTag: null,
  split: false,
  block: true
};

const defaultRule = {
  group(tag, tokens, interpreter) {
    if (tag.groups.length === 0) {
      const [contents, tokens1] = splitTokensBeforeWhere(
        tokens,
        token => token.text === "\n"
      );
      tag =
        contents.length > 0
          ? { ...tag, groups: [makeImplicitGroup(contents)] }
          : tag;
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  text(tag, state, interpreter) {
    if (tag.groups.length === 0) {
      return state;
    }
    const lastGroup = tag.groups[tag.groups.length - 1];
    let contents = lastGroup.contents;
    if (lastGroup.implicit) {
      contents = removeLeadingWhitespace(lastGroup.contents);
    }
    return interpreter.text(contents, state);
  },
  tag: null,
  lineTag: "p",
  split: true,
  block: false,
  getAttrs() {
    return null;
  },
  html(tag, state, interpreter) {
    const lastGroup = tag.groups[tag.groups.length - 1];
    let contents = lastGroup != null ? lastGroup.contents : [];
    this.attrs = this.getAttrs ? this.getAttrs(tag, state, interpreter) : null;
    return interpreter.html(contents, state);
  }
};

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
    this.ruleStack = [
      {
        begin: beginRule,
        end: endRule,
        document: documentRule,
        b: strongRule,
        i: emphRule,
        strike: strikeRule,
        h1: h1Rule,
        h2: h2Rule,
        link: linkRule,
        steps: stepsRule,
        points: pointsRule,
        blockquote: blockquoteRule,
        code: codeRule,
        codeblock: codeblockRule
      }
    ];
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
        const childRule = this.getRule(token.name);
        if (childRule.block) {
          stack = clearLine(stack);
        }
        this.ruleStack.push(childRule.rules || {});
        stack = stack.concat([
          {
            ...state,
            html: "",
            line: "",
            rule: childRule
          }
        ]);
        stack = childRule.html(token, stack, this);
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

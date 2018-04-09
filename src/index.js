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
  const start = contents[0].position.start;
  const end = contents[contents.length - 1].position.end;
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

const bRule = {
  tag: "strong"
};

const iRule = {
  tag: "em"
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

const olRule = {
  tag: "ol",
  block: true,
  split: false,
  rules: {
    "-": dashRule
  }
};

const ulRule = {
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

function isNewline(t) {
  return /(\r\n|\r|\n)/.test(t);
}

function combineLastTwoElements(arr, combineFn = (a, b) => a + b) {
  if (arr.length < 2) {
    return arr;
  }
  return arr
    .slice(0, -2)
    .concat([combineFn(arr[arr.length - 2], arr[arr.length - 1])]);
}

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
  getAttrs() {},
  html(tag, state, interpreter) {
    const lastGroup = tag.groups[tag.groups.length - 1];
    let contents = lastGroup != null ? lastGroup.contents : [];
    if (lastGroup && lastGroup.implicit) {
      contents = removeLeadingWhitespace(lastGroup.contents);
    }
    return interpreter.html(contents, state);
  }
};

// Interpreter
export class Interpreter {
  static defaultRule = defaultRule;

  constructor() {
    this.defaultRule = this.constructor.defaultRule;
    this.ruleStack = [
      {
        begin: beginRule,
        document: documentRule,
        b: bRule,
        i: iRule,
        h1: h1Rule,
        h2: h2Rule,
        link: linkRule,
        ol: olRule,
        ul: ulRule,
        blockquote: blockquoteRule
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
        return rule;
      }
      i--;
    }
    return this.defaultRule;
  }

  getRuleMethod(ruleName, methodName) {
    let i = this.ruleStack.length - 1;
    let rule;
    while (i > -1) {
      const rules = this.ruleStack[i];
      rule = rule || rules[ruleName];
      const method = rule && rule[methodName];
      if (method != null) {
        return method.bind(rule);
      }
      i--;
    }
    return this.defaultRule[methodName].bind(rule || this.defaultRule);
  }

  group(tokens) {
    const groupedTokens = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === "tag") {
        const groupRule = this.getRule(token.name);
        const groupRuleMethod = this.getRuleMethod(token.name, "group");
        this.ruleStack.push(groupRule.rules || {});
        [token, tokens] = groupRuleMethod(token, tokens, this);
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
          textRule = this.getRuleMethod(token.name, "text");
          state = textRule(token, state, this);
          break;
        default:
          throw new Error(`unexpected token type: ${token.type}`);
      }
    }
    return topLevelCall ? state.text : state;
  }

  html(tokens, state) {
    const topLevelCall = state == null;
    state = state || {
      // propagate forward and down
      html: [""],
      lineHtml: [""],

      // propagate down only
      tag: this.defaultRule.tag,
      attrs: null,
      lineTag: this.defaultRule.lineTag,
      split: this.defaultRule.split,
      block: this.defaultRule.block
    };
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      state = {
        ...state
      };
      // console.log(global.poop ? '\x1b[31m' + JSON.stringify(global.poop.slice(0, token.position.start ? token.position.start.offset : 0) + '^' + global.poop.slice(token.position.start ? token.position.start.offset : 0)) + '\x1b[0m' : '');
      // console.log(JSON.stringify(token.name && '\\' + token.name || token.text), state);
      if (token.type === "text") {
        if (isNewline(token.text)) {
          let lineHtml = state.lineHtml;
          // linehtml repetition
          if (lineHtml.join("").trim()) {
            if (state.split && state.tag != null) {
              if (lineHtml[lineHtml.length - 1].trim()) {
                lineHtml = lineHtml
                  .slice(0, -1)
                  .concat([
                    createHtml(
                      state.tag,
                      state.attrs,
                      lineHtml[lineHtml.length - 1].trim()
                    )
                  ]);
              }
            }
            if (state.lineTag != null) {
              lineHtml = createHtml(
                state.lineTag,
                null,
                lineHtml.join("").trim()
              );
            } else {
              lineHtml = lineHtml.join("").trim();
            }
          } else {
            lineHtml = "";
          }
          state = {
            ...state,
            lineHtml: [""],
            html: state.html
              .slice(0, -1)
              .concat([state.html[state.html.length - 1] + lineHtml])
          };
        } else {
          state = {
            ...state,
            lineHtml: state.lineHtml
              .slice(0, -1)
              .concat([state.lineHtml[state.lineHtml.length - 1] + token.text])
          };
        }
      } else if (token.type === "tag") {
        const htmlRule = this.getRule(token.name);
        if (htmlRule.block) {
          let lineHtml = state.lineHtml;
          // linehtml repetition
          if (lineHtml.join("").trim()) {
            if (state.split && state.tag != null) {
              if (lineHtml[lineHtml.length - 1].trim()) {
                lineHtml = lineHtml
                  .slice(0, -1)
                  .concat([
                    createHtml(
                      state.tag,
                      state.attrs,
                      lineHtml[lineHtml.length - 1].trim()
                    )
                  ]);
              }
            }
            if (state.lineTag != null) {
              lineHtml = createHtml(
                state.lineTag,
                null,
                lineHtml.join("").trim()
              );
            } else {
              lineHtml = lineHtml.join("").trim();
            }
          } else {
            lineHtml = "";
          }
          state = {
            ...state,
            lineHtml: [""],
            html: state.html
              .slice(0, -1)
              .concat([state.html[state.html.length - 1] + lineHtml])
          };
        }
        this.ruleStack.push(htmlRule.rules || {});
        const htmlRuleMethod = this.getRuleMethod(token.name, "html");
        state = {
          ...state,
          ...htmlRuleMethod(
            token,
            {
              ...state,
              tag: "tag" in htmlRule ? htmlRule.tag : this.defaultRule.tag,
              attrs:
                "getAttrs" in htmlRule
                  ? htmlRule.getAttrs(token, state, this)
                  : this.defaultRule.getAttrs(token, state, this),
              lineTag:
                "lineTag" in htmlRule
                  ? htmlRule.lineTag
                  : this.defaultRule.lineTag,
              split:
                "split" in htmlRule ? htmlRule.split : this.defaultRule.split,
              block:
                "block" in htmlRule ? htmlRule.block : this.defaultRule.block,
              html: state.html.concat([""]),
              lineHtml: state.lineHtml.concat([""]),
              tagName: token.name
            },
            this
          )
        };
        this.ruleStack.pop();
      } else {
        throw new Error(`Unexpected token type: ${token.type}`);
      }
      // console.log(JSON.stringify(token.name && '\\' + token.name || token.text), state);
    }

    let lineHtml = state.lineHtml;
    let html = state.html;
    if (state.block && state.tag != null && lineHtml.join("").trim()) {
      html = html
        .slice(0, -1)
        .concat([
          html[html.length - 1] +
            createHtml(state.tag, state.attrs, lineHtml.join("").trim())
        ]);
      html = combineLastTwoElements(html);
      lineHtml = [""];
    } else if (state.split && state.tag != null && lineHtml.join("").trim()) {
      if (lineHtml[lineHtml.length - 1].trim()) {
        lineHtml = lineHtml
          .slice(0, -1)
          .concat([
            createHtml(
              state.tag,
              state.attrs,
              lineHtml[lineHtml.length - 1].trim()
            )
          ]);
      } else {
        lineHtml = lineHtml.slice(0, -1);
      }
      html = combineLastTwoElements(html);
    } else if (
      !state.split &&
      state.tag != null &&
      (html[html.length - 1] + lineHtml[lineHtml.length - 1]).trim()
    ) {
      const lastLineHtml = lineHtml[lineHtml.length - 1].trim();
      let lastHtml = html[html.length - 1];
      lastHtml = createHtml(state.tag, state.attrs, lastHtml + lastLineHtml);
      lineHtml = lineHtml.length > 1 ? lineHtml.slice(0, -1) : lineHtml;
      html = combineLastTwoElements(html.slice(0, -1).concat([lastHtml]));
    } else {
      html = combineLastTwoElements(html);
      lineHtml = combineLastTwoElements(lineHtml);
    }

    if (topLevelCall) {
      // linehtml repetition
      if (lineHtml.join("").trim()) {
        if (state.split && state.tag != null) {
          if (lineHtml[lineHtml.length - 1].trim()) {
            lineHtml = lineHtml
              .slice(0, -1)
              .concat([
                createHtml(
                  state.tag,
                  state.attrs,
                  lineHtml[lineHtml.length - 1].trim()
                )
              ]);
          }
        }
        if (state.lineTag != null) {
          lineHtml = createHtml(state.lineTag, null, lineHtml.join("").trim());
        } else {
          lineHtml = lineHtml.join("").trim();
        }
      } else {
        lineHtml = "";
      }
      return html.join("") + lineHtml;
    }
    return {
      html,
      lineHtml
    };
  }
}

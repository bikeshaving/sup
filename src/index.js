import { parse } from './parser';
export { parse };

function removeLeadingWhitespace(contents) {
  let first = contents[0];
  if (first.type === 'text') {
    first = {
      ...first,
      text: first.text.replace(/^\s/, ''),
    };
    return [first].concat(contents.slice(1));
  }
  return contents;
}

function splitTokensWhere(tokens, fn) {
  const before = [];
  let beginCount = 0;
  let found = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (beginCount <= 0 && fn(token)) {
      found = i;
      break;
    } else {
      if (token.name === 'begin') {
        beginCount++;
      } else if (token.name === 'end') {
        beginCount--;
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
    type: 'group',
    implicit: true,
    contents,
    position: { start, end },
  };
}

function makeImplicitTag(tagName, groups) {
  return {
    type: 'tag',
    name: tagName,
    implicit: true,
    groups,
    // TODO: add position
    position: {},
  };
}

// RULES
const beginRule = {
  group(tag, tokens, interpreter) {
    [tag, tokens] = interpreter.defaultRule.group(tag, tokens, interpreter);
    const tagName = tag.groups[0] ? interpreter.text(tag.groups[0].contents).trim() : '';
    const [contents, tokens1] = splitTokensWhere(tokens, (token) => token.name === 'end');
    const childGroups = tag.groups
      .slice(1)
      .concat([makeImplicitGroup(contents)]);
    const childTag = makeImplicitTag(tagName, childGroups);
    const group = makeImplicitGroup([childTag]);
    tag = { ...tag, groups: tag.groups.slice(0,1).concat([group]) };
    return [tag, tokens1];
  },
  html(tag, state, interpreter) {
    if (tag.groups.length === 0) {
      return state;
    }
    return interpreter.html(tag.groups[tag.groups.length - 1].contents, state);
  },
};

const documentRule = {
  text(tag, state, interpreter) {
    state = interpreter.defaultRule.text(tag, state, interpreter);
    return { ...state, endDocument: true };
  },
  html(tag, state, interpreter) {
    state = interpreter.defaultRule.html(tag, state, interpreter);
    return {
      ...state,
      wrapLine: !state.startLine || !state.endLine,
    };
  },
};

// TODO: reduce html code repetition
const h1Rule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      tag: 'h1',
      splitOnLine: true,
      wrapLine: !state.startLine || !state.endLine,
    };
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      tag: state.tag,
      splitOnLine: state.splitOnLine,
    };
  },
};

const h2Rule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      tag: 'h2',
      wrapLine: !state.startLine || !state.endLine,
    };
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      tag: state.tag,
    };
  },
};

const bRule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      splitOnLine: true,
      tag: 'strong',
    };
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      tag: state.tag,
      splitOnLine: state.splitOnLine,
    };
  },
};
const linkRule = {
  html(tag, state, interpreter) {
    const href = tag.groups[0] ? interpreter.text(tag.groups[0].contents).trim() : '';
    let childState = {
      ...state,
      splitOnLine: true,
      tag: 'a',
      attrs: { href },
    };
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      tag: state.tag,
      attrs: state.attrs,
      splitOnLine: state.splitOnLine,
    };
  },
};

const olRule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      tag: 'ol',
      splitOnLine: false,
    }
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      wrapLine: !state.startLine || !state.endLine,
      tag: state.tag,
      splitOnLine: state.splitOnLine,
    };
  },
};

const ulRule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      tag: 'ul',
      splitOnLine: false,
    }
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      wrapLine: !state.startLine || !state.endLine,
      tag: state.tag,
      splitOnLine: state.splitOnLine,
    };
  },
};

function createHtmlAttrs(obj) {
  if (obj != null) {
    return Object.entries(obj).reduce((attrs, [k,v]) => {
      return v ? attrs + `${k}="${v.replace('"', '&quot;')}"` : attrs;
    }, '');
  }
  return '';
}

function createHtml(tag, attrs, children) {
  attrs = createHtmlAttrs(attrs);
  return `<${tag}${ attrs ? ' ' : ''}${attrs}>${children}</${tag}>`;
}

export class Interpreter {
  static defaultRule = {
    group(tag, tokens, interpreter) {
      if (tag.groups.length === 0) {
        const [contents, tokens1] = splitTokensWhere(tokens, (token) => token.text === '\n');
        tag = contents.length > 0 ? { ...tag, groups: [makeImplicitGroup(contents)] } : tag;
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
    html(tag, state, interpreter) {
      if (tag.groups.length === 0) {
        return state;
      }
      const lastGroup = tag.groups[tag.groups.length - 1];
      let contents = lastGroup.contents;
      if (lastGroup.implicit) {
        contents = removeLeadingWhitespace(lastGroup.contents);
      }
      const childState = interpreter.html(contents, {
        ...state,
        html: '',
        lineHtml: '',
      });
      return {
        ...childState,
        tag: state.tag,
        html: state.html,
        lineHtml: state.lineHtml + childState.html,
      };
    },
  }

  constructor() {
    this.defaultRule = this.constructor.defaultRule;
    this.ruleStack = [
      {
        begin: beginRule,
        document: documentRule,
        b: bRule,
        h1: h1Rule,
        h2: h2Rule,
        link: linkRule,
        ol: olRule,
        ul: ulRule,
      },
    ];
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
    return this.defaultRule[methodName].bind(rule);
  }

  group(tokens) {
    const groupedTokens = [];
    while (tokens.length > 0) {
      let token = tokens[0];
      tokens = tokens.slice(1);
      if (token.type === 'tag') {
        const groupRule = this.getRuleMethod(token.name, 'group');
        [token, tokens] = groupRule(token, tokens, this);
        token = {
          ...token,
          groups: token.groups.map((group) => {
            return {
              ...group,
              contents: this.group(group.contents),
            };
          }),
        };
      }
      groupedTokens.push(token);
    }
    return groupedTokens;
  }

  text(tokens, state) {
    const topLevelCall = state == null;
    state = state || {
      text: '',
      endDocument: false,
    };
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      let textRule;
      switch (token.type) {
      case 'text':
        if (!state.endDocument) {
          state = { ...state, text: state.text + token.text };
        }
        break;
      case 'tag':
        textRule = this.getRuleMethod(token.name, 'text');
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
      html: '',
      lineHtml: '',

      tag: null,
      attrs: {},
      lineTag: 'p',
      lineAttrs: {},

      startLine: true,
      endLine: false,
      wrapLine: true,
      splitOnLine: true,
      endDocument: false,
    };
    for (let i = 0; i < tokens.length; i++) {
      if (state.endDocument) {
        break;
      }
      const token = tokens[i];
      state = {
        ...state,
        endLine: tokens[i + 1] == null || /(\r\n|\r|\n)/.test(tokens[i + 1].text),
      };
      let htmlRule;
      switch (token.type) {
      case 'text':
        if (/(\r\n|\r|\n)/.test(token.text)) {
          let lineHtml;
          if (state.splitOnLine && state.tag != null) {
            lineHtml = createHtml(state.tag, state.attrs, state.lineHtml);
          } else if (state.wrapLine && state.lineTag != null) {
            lineHtml = createHtml(state.lineTag, state.lineAttrs, state.lineHtml);
          } else {
            lineHtml = state.lineHtml;
          }
          state = {
            ...state,
            lineHtml: '',
            html: state.html + lineHtml,
            startLine: true,
            wrapLine: true,
          };
        } else {
          state = {
            ...state,
            startLine: state.startLine && !token.text.trim(),
            lineHtml: state.lineHtml + token.text,
          };
        }
        break;
      case 'tag':
        htmlRule = this.getRuleMethod(token.name, 'html');
        state = htmlRule(token, state, this);
        break;
      default:
        throw new Error(`unexpected token type: ${token.type}`);
      }
      // console.log(JSON.stringify(token.name || token.text), state);
    }
    if (!state.endDocument) {
      let html = state.html;
      if (state.lineHtml) {
        if (state.splitOnLine && state.tag != null) {
          html += createHtml(state.tag, state.attrs, state.lineHtml);
        } else if (topLevelCall && state.lineTag != null) {
          html += createHtml(state.lineTag, state.lineAttrs, state.lineHtml);
        } else {
          html += state.lineHtml;
        }
      }
      if (!state.splitOnLine && state.tag != null) {
        html = createHtml(state.tag, state.attrs, html);
      }
      state = {
        ...state,
        html,
        lineHtml: '',
      };
    }
    return topLevelCall ? state.html : state;
  }
}

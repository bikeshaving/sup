import { createToken, Lexer, Parser } from 'chevrotain';

const RegularText = createToken({ name: 'RegularText', pattern: /[^\\{}`\r\n]+/ });
const Newline = createToken({ name: 'Newline', pattern: /(\r\n|\r|\n)/, line_breaks: true });
const Tag = createToken({ name: 'Tag', pattern: /\\([\s\\{}`]|[^\s\\{}`]+)/ });
const LeftCurly = createToken({ name: 'LeftCurly', pattern: /{/ });
const RightCurly = createToken({ name: 'RightCurly', pattern: /}/ });

let prevFence = null;
function matchFence(text, startOffset) {
  let fence = '';
  let offset = startOffset;
  // TODO: allow closing fence to have more backticks than opening fence
  while (text[offset] === '`' && (prevFence == null || fence.length < prevFence.length)) {
    fence += text[offset];
    offset += 1;
  }
  if (fence === '') {
    return null;
  }
  prevFence = prevFence == null ? fence : null;
  return [fence];
}

const Fence = createToken({
  name: 'Fence',
  pattern: { exec: matchFence },
  line_breaks: true,
});
Fence.LABEL = "'`'";

function matchFencedContents(text, startOffset) {
  let combo = 0;
  let offset = startOffset;
  let contents = '';
  while (text[offset] != null && prevFence != null && combo < prevFence.length) {
    if (text[offset] === '`') {
      combo += 1;
    } else {
      combo = 0;
    }
    contents += text[offset];
    offset += 1;
  }
  contents = contents.replace(/`*$/, '');
  if (contents === '') {
    return null;
  }
  return [contents];
}

const FenceContents = createToken({
  name: 'FenceContents',
  pattern: { exec: matchFencedContents },
  line_breaks: true,
});

const tokens = [FenceContents, Tag, LeftCurly, RightCurly, Fence, RegularText, Newline];

const SupLexer = new Lexer(tokens, {
  // Less position info tracked, reduces verbosity of the playground output.
  positionTracking: 'full',
  // Adds tokenClassName property to the output for easier debugging in the playground
  // Do not use this flag in a productive env, as it will hurt performance.
  debug: true
});


class SupParser extends Parser {
  constructor(input) {
    super(input, tokens, {
      recoveryEnabled: true,
      // This will automatically create a Concrete Syntax Tree
      // You can inspect this structure in the output window.
      outputCst: true,
    });

    this.RULE('document', () => {
      this.MANY(() => {
        this.OR([
          { ALT: () => { this.CONSUME(RegularText); } },
          { ALT: () => { this.CONSUME(Newline); } },
          { ALT: () => { this.SUBRULE(this.tag); } },
        ]);
      });
    });

    this.RULE('tag', () => {
      this.CONSUME(Tag);
      this.MANY(() => {
        this.OR([
          { ALT: () => { this.SUBRULE(this.curlyGroup); } },
          { ALT: () => { this.SUBRULE(this.backtickGroup); } },
        ]);
      });
    });

    // TODO: disallow newlines in curly group
    this.RULE('curlyGroup', () => {
      this.CONSUME(LeftCurly);
      this.SUBRULE(this.document);
      this.CONSUME(RightCurly);
    });

    this.RULE('backtickGroup', () => {
      this.CONSUME(Fence);
      this.CONSUME(FenceContents);
      this.CONSUME2(Fence);
    });

    Parser.performSelfAnalysis(this);
  }
}

const parser = new SupParser([], {outputCst: true});
const BaseSupVisitor = parser.getBaseCstVisitorConstructor();

class JSONSupVisitor extends BaseSupVisitor {
  constructor() {
    super();
    this.validateVisitor();
  }

  nodeCompare(a,b) {
    return a.position.start.offset - b.position.start.offset;
  }

  document(ctx) {
    const texts = ctx.RegularText.map(t => {
      return {
        type: 'text',
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn,
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn,
          },
        },
      };
    });
    const newlines = ctx.Newline.map(t => {
      return {
        type: 'text',
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn,
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn,
          },
        },
      };
    });
    const tags = ctx.tag.map(t => this.visit(t));
    const doc = texts.concat(newlines).concat(tags).sort(this.nodeCompare);

    return doc;
  }

  tag(ctx) {
    const tagName = ctx.Tag[0];
    const name = tagName.image.slice(1);
    const start = {
      offset: tagName.startOffset,
      line: tagName.startLine,
      col: tagName.startColumn,
    };
    const end = {
      offset: tagName.endOffset,
      line: tagName.endLine,
      col: tagName.endColumn,
    };
    const curlyGroups = ctx.curlyGroup.map(t => this.visit(t));
    const backtickGroups = ctx.backtickGroup.map(t => this.visit(t));
    const groups = curlyGroups.concat(backtickGroups).sort(this.nodeCompare);
    return {
      type: 'tag',
      name,
      groups,
      position: { start, end },
    };
  }

  curlyGroup(ctx) {
    const leftCurly = ctx.LeftCurly[0];
    const rightCurly = ctx.RightCurly[0];
    return {
      type: 'group',
      contents: this.visit(ctx.document),
      position: {
        start: {
          offset: leftCurly.startOffset,
          line: leftCurly.startLine,
          col: leftCurly.startColumn,
        },
        end: {
          offset: rightCurly.endOffset,
          line: rightCurly.endLine,
          col: rightCurly.endColumn,
        },
      },
    };
  }

  backtickGroup(ctx) {
    let leftFence = ctx.Fence[0];
    let rightFence = ctx.Fence[1];
    const fenceContents = ctx.FenceContents[0];
    // do I need this?
    if (rightFence.startOffset < leftFence.startOffset) {
      [leftFence, rightFence] = [rightFence, leftFence];
    }
    return {
      type: 'group',
      contents: [
        {
          type: 'text',
          text: fenceContents.image,
          position: {
            start: {
              offset: fenceContents.startOffset,
              line: fenceContents.startLine,
              col: fenceContents.startColumn,
            },
            end: {
              offset: fenceContents.endOffset,
              line: fenceContents.endLine,
              col: fenceContents.endColumn,
            },
          },
        },
      ],
      position: {
        start: {
          offset: leftFence.startOffset,
          line: leftFence.startLine,
          col: leftFence.startColumn,
        },
        end: {
          offset: rightFence.endOffset,
          line: rightFence.endLine,
          col: rightFence.endColumn,
        },
      },
    };
  }
}

const visitor = new JSONSupVisitor();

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

export function parse(text) {
  const lexResult = SupLexer.tokenize(text);
  if (lexResult.errors.length > 0) {
    throw lexResult.errors;
  }
  parser.input = lexResult.tokens;
  const result = parser.document();
  if (parser.errors.length > 0) {
    throw parser.errors;
  }
  return visitor.visit(result);
}

function splitBeforeNewline(tokens) {
  const index = tokens.findIndex(token => token.type === 'text' && /(\r\n|\r|\n)/.test(token.text));
  if (index === -1) {
    return [tokens, []];
  }
  return [tokens.slice(0, index), tokens.slice(index)];
}

function splitAfterTag(tokens, tagName) {
  const index = tokens.findIndex(token => token.type === 'tag' && token.name === tagName);
  if (index === -1) {
    return [tokens, []];
  }
  return [tokens.slice(0, index + 1), tokens.slice(index + 1)];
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

function makeImplicitTag(tagName, contents) {
  const group = makeImplicitGroup(contents);
  const start = group.position.start;
  const end = group.position.start;
  return {
    type: 'tag',
    name: tagName,
    implicit: true,
    groups: [group],
    position: { start, end },
  };
}

const beginRule = {
  group(tag, tokens, interpreter) {
    [tag, tokens] = interpreter.defaultRule.group(tag, tokens, interpreter);
    const tagName = tag.groups[0] ? interpreter.text(tag.groups[0].contents).trim() : '';
    const [contents, tokens1] = splitAfterTag(tokens, 'end');
    const childTag = makeImplicitTag(tagName, interpreter.group(contents));
    const group = makeImplicitGroup(interpreter.group([childTag]));
    tag = { ...tag, groups: tag.groups.concat([group]) };
    return [tag, tokens1];
  },
  html(tag, state, interpreter) {
    state = interpreter.defaultRule.html(tag, state, interpreter);
    return {
      ...state,
      wrapLine: !state.startLine || !state.endLine,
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

const h1Rule = {
  html(tag, state, interpreter) {
    let childState = {
      ...state,
      lineHtml: '',
      tag: 'h1',
      wrapLine: !state.startLine || !state.endLine,
    };
    childState = interpreter.defaultRule.html(tag, childState, interpreter);
    return {
      ...childState,
      tag: state.tag,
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
        const [contents, tokens1] = splitBeforeNewline(tokens);
        const group = contents.length > 0 ? makeImplicitGroup(interpreter.group(contents)) : null;
        tag = contents.length > 0 ? { ...tag, groups: [group] } : tag;
        return [tag, tokens1];
      }
      return [tag, tokens];
    },
    text(tag, state, interpreter) {
      const lastGroup = tag.groups[tag.groups.length - 1];
      if (lastGroup == null) {
        return state;
      }
      let contents = lastGroup.contents;
      if (lastGroup.implicit) {
        contents = removeLeadingWhitespace(lastGroup.contents);
      }
      return interpreter.text(contents, state);
    },
    html(tag, state, interpreter) {
      const lastGroup = tag.groups[tag.groups.length - 1];
      if (lastGroup == null) {
        return state;
      }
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
        link: linkRule,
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

      tag: null, attrs: {},
      lineTag: 'p', lineAttrs: {},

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

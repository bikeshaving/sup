import { createToken, Lexer, Parser } from "chevrotain";

const RegularText = createToken({
  name: "RegularText",
  pattern: /[^\\{}|\r\n]+/,
});

const Newline = createToken({
  name: "Newline",
  pattern: /(\r\n|\r|\n)/,
  line_breaks: true,
});

const Tag = createToken({
  name: "Tag",
  pattern: /\\([\s\\{}|]|[^\s\\{}|]+)/,
  line_breaks: true,
});

const LeftCurly = createToken({ name: "LeftCurly", pattern: /{/ });

const RightCurly = createToken({ name: "RightCurly", pattern: /}/ });

// equivalent regex for escape group: /(\|+)([^\|]*\1\|*)?/
let prevFence = null;

const EscapeFence = createToken({
  name: "EscapeFence",
  pattern(text, startOffset) {
    let fence = "";
    let offset = startOffset;
    while (text[offset] === "|") {
      fence += text[offset];
      offset += 1;
    }
    if (fence === "") {
      return null;
    }
    prevFence = prevFence == null ? fence : null;
    return [fence];
  },
  start_chars_hint: ["|"],
});

const EscapeContents = createToken({
  name: "EscapeContents",
  pattern(text, startOffset) {
    let nextFence = "";
    let offset = startOffset;
    let contents = "";
    while (
      prevFence != null &&
      text[offset] != null &&
      (nextFence.length < prevFence.length || text[offset] === "|")
    ) {
      nextFence = text[offset] === "|" ? nextFence + text[offset] : "";
      contents += text[offset];
      offset += 1;
    }
    if (nextFence.length) {
      contents = contents.slice(0, -nextFence.length);
    }
    if (contents === "") {
      return null;
    }
    return [contents];
  },
  line_breaks: true,
});

const tokens = [
  EscapeContents,
  Tag,
  LeftCurly,
  RightCurly,
  EscapeFence,
  RegularText,
  Newline,
];

const SupLexer = new Lexer(tokens, {
  positionTracking: "full",
  debug: !(process && process.env && process.env.NODE_ENV === "production"),
});

function tokenize(text) {
  // NOTE: we need to make sure to reset token function closure between lexes
  // Do not call SupLexer.tokenize directly.
  prevFence = null;
  return SupLexer.tokenize(text);
}

class SupParser extends Parser {
  constructor(input) {
    super(input, tokens, {
      recoveryEnabled: true,
      outputCst: true,
    });

    this.RULE("document", () => {
      this.MANY(() => {
        this.OR([
          {
            ALT: () => {
              this.CONSUME(RegularText);
            },
          },
          {
            ALT: () => {
              this.CONSUME(Newline);
            },
          },
          {
            ALT: () => {
              this.SUBRULE(this.tag);
            },
          },
        ]);
      });
    });

    this.RULE("tag", () => {
      this.CONSUME(Tag);
      this.MANY(() => {
        this.OR([
          {
            ALT: () => {
              this.SUBRULE(this.group);
            },
          },
          {
            ALT: () => {
              this.SUBRULE(this.escapeGroup);
            },
          },
        ]);
      });
    });

    this.RULE("groupContents", () => {
      this.MANY(() => {
        this.OR([
          {
            ALT: () => {
              this.CONSUME(RegularText);
            },
          },
          {
            ALT: () => {
              this.SUBRULE(this.tag);
            },
          },
        ]);
      });
    });

    this.RULE("group", () => {
      this.CONSUME(LeftCurly);
      this.SUBRULE(this.groupContents);
      this.CONSUME(RightCurly);
    });

    this.RULE("escapeGroup", () => {
      this.CONSUME(EscapeFence);
      this.CONSUME(EscapeContents);
      this.CONSUME2(EscapeFence);
    });

    this.performSelfAnalysis();
  }
}

const parser = new SupParser(tokens);

function getStart(token) {
  return {
    offset: token.startOffset,
    line: token.startLine - 1,
    col: token.startColumn - 1,
  };
}

function getEnd(token) {
  return {
    offset: token.endOffset,
    line: token.endLine - 1,
    col: token.endColumn - 1,
  };
}

const BaseSupVisitor = parser.getBaseCstVisitorConstructor();

function nodeCompare(a, b) {
  return a.position.start.offset - b.position.start.offset;
}

class JSONSupVisitor extends BaseSupVisitor {
  constructor() {
    super();
    this.validateVisitor();
  }

  document(ctx) {
    const texts = ctx.RegularText
      ? ctx.RegularText.map((t) => ({
          type: "text",
          text: t.image,
          position: {
            start: getStart(t),
            end: getEnd(t),
          },
        }))
      : [];
    const newlines = ctx.Newline
      ? ctx.Newline.map((t) => ({
          type: "text",
          text: t.image,
          newline: true,
          position: {
            start: getStart(t),
            end: getEnd(t),
          },
        }))
      : [];
    const tags = ctx.tag ? ctx.tag.map((t) => this.visit(t)) : [];
    return texts
      .concat(newlines)
      .concat(tags)
      .sort(nodeCompare);
  }

  tag(ctx) {
    const tagName = ctx.Tag[0];
    const name = tagName.image.slice(1);
    const start = getStart(tagName);
    const end = getEnd(tagName);
    const groups = ctx.group ? ctx.group.map((t) => this.visit(t)) : [];
    const escapeGroups = ctx.escapeGroup
      ? ctx.escapeGroup.map((t) => this.visit(t))
      : [];
    return {
      type: "tag",
      name,
      groups: groups.concat(escapeGroups).sort(nodeCompare),
      position: { start, end },
    };
  }

  group(ctx) {
    const leftCurly = ctx.LeftCurly[0];
    const contents = this.visit(ctx.groupContents);
    const start = getStart(leftCurly);
    let end;
    if (ctx.RightCurly && !ctx.RightCurly[0].isInsertedInRecovery) {
      end = getEnd(ctx.RightCurly[0]);
    } else if (contents[contents.length - 1]) {
      end = contents[contents.length - 1].position.end;
    } else {
      end = start;
    }
    return {
      type: "group",
      contents,
      position: { start, end },
    };
  }

  groupContents(ctx) {
    const texts = ctx.RegularText
      ? ctx.RegularText.map((t) => ({
          type: "text",
          text: t.image,
          position: {
            start: getStart(t),
            end: getEnd(t),
          },
        }))
      : [];
    const tags = ctx.tag ? ctx.tag.map((t) => this.visit(t)) : [];
    return texts.concat(tags).sort(nodeCompare);
  }

  escapeGroup(ctx) {
    const contents = [];
    if (ctx.EscapeContents) {
      contents.push({
        type: "text",
        text: ctx.EscapeContents[0].image,
        position: {
          start: getStart(ctx.EscapeContents[0]),
          end: getEnd(ctx.EscapeContents[0]),
        },
      });
    }
    const start = getStart(ctx.EscapeFence[0]);
    let end;
    if (ctx.EscapeFence[1] && !ctx.EscapeFence[1].isInsertedInRecovery) {
      end = getEnd(ctx.EscapeFence[1]);
    } else if (contents[contents.length - 1]) {
      end = contents[contents.length - 1].position.end;
    } else {
      end = start;
    }
    return {
      type: "group",
      contents,
      position: { start, end },
    };
  }
}

const visitor = new JSONSupVisitor();

function formatLexerError(error) {
  const start = {
    offset: error.offset,
    line: error.line - 1,
    col: error.column - 1,
  };
  const end = {
    offset: error.offset + error.length,
    // TODO: figure out if lexer errors can span multiple lines
    line: error.line - 1,
    col: error.column + error.length - 1,
  };
  return {
    message: error.message,
    position: { start, end },
  };
}

function formatParserError(error) {
  const start = getStart(error.token);
  const end = error.resyncedTokens.length
    ? getEnd(error.resyncedTokens[error.resyncedTokens.length - 1])
    : getEnd(error.token);
  return {
    message: error.message,
    position: { start, end },
  };
}

export function parse(text) {
  const lexResult = tokenize(text);
  parser.input = lexResult.tokens;
  const result = parser.document();
  const errors = [
    ...lexResult.errors.map(formatLexerError),
    ...parser.errors.map(formatParserError),
  ];
  return {
    errors,
    tokens: visitor.visit(result),
  };
}

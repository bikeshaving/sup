import { createToken, Lexer, Parser } from "chevrotain";

const RegularText = createToken({
  name: "RegularText",
  pattern: /[^\\{}`\r\n]+/,
});

const Newline = createToken({
  name: "Newline",
  pattern: /(\r\n|\r|\n)/,
  line_breaks: true,
});

const Tag = createToken({
  name: "Tag",
  pattern: /\\([\s\\{}`]|[^\s\\{}`]+)/,
  line_breaks: true,
});

const LeftCurly = createToken({ name: "LeftCurly", pattern: /\{/ });

const RightCurly = createToken({ name: "RightCurly", pattern: /\}/ });

// NOTE: equivalent regex for backtick group: /(`+)([^`]*\1`*)?/
let prevFence = null;
function matchFence(text, startOffset) {
  let fence = "";
  let offset = startOffset;
  while (text[offset] === "`") {
    fence += text[offset];
    offset += 1;
  }
  if (fence === "") {
    return null;
  }
  prevFence = prevFence == null ? fence : null;
  return [fence];
}

const Fence = createToken({
  name: "Fence",
  pattern: matchFence,
  start_chars_hint: ["`"],
});
Fence.LABEL = "'`'";

function matchFencedContents(text, startOffset) {
  let nextFence = "";
  let offset = startOffset;
  let contents = "";
  while (
    prevFence != null &&
    text[offset] != null &&
    (nextFence.length < prevFence.length || text[offset] === "`")
  ) {
    nextFence = text[offset] === "`" ? nextFence + text[offset] : "";
    contents += text[offset];
    offset += 1;
  }
  contents = contents.replace(new RegExp(nextFence + "$"), "");
  if (contents === "") {
    return null;
  }
  return [contents];
}

const FenceContents = createToken({
  name: "FenceContents",
  pattern: matchFencedContents,
  line_breaks: true,
});

const tokens = [
  FenceContents,
  Tag,
  LeftCurly,
  RightCurly,
  Fence,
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
      // This will automatically create a Concrete Syntax Tree
      // You can inspect this structure in the output window.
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
              this.SUBRULE(this.curlyGroup);
            },
          },
          {
            ALT: () => {
              this.SUBRULE(this.backtickGroup);
            },
          },
        ]);
      });
    });

    this.RULE("curlyContents", () => {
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

    this.RULE("curlyGroup", () => {
      this.CONSUME(LeftCurly);
      this.SUBRULE(this.curlyContents);
      this.CONSUME(RightCurly);
    });

    this.RULE("backtickGroup", () => {
      this.CONSUME(Fence);
      this.CONSUME(FenceContents);
      this.CONSUME2(Fence);
    });

    Parser.performSelfAnalysis(this);
  }
}

const parser = new SupParser([], { outputCst: true });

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
    const curlyGroups = ctx.curlyGroup
      ? ctx.curlyGroup.map((t) => this.visit(t))
      : [];
    const backtickGroups = ctx.backtickGroup
      ? ctx.backtickGroup.map((t) => this.visit(t))
      : [];
    const groups = curlyGroups.concat(backtickGroups).sort(nodeCompare);
    return {
      type: "tag",
      name,
      groups,
      position: { start, end },
    };
  }

  curlyGroup(ctx) {
    const leftCurly = ctx.LeftCurly[0];
    const contents = this.visit(ctx.curlyContents);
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

  curlyContents(ctx) {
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

  backtickGroup(ctx) {
    const contents = [];
    if (ctx.FenceContents) {
      contents.push({
        type: "text",
        text: ctx.FenceContents[0].image,
        position: {
          start: getStart(ctx.FenceContents[0]),
          end: getEnd(ctx.FenceContents[0]),
        },
      });
    }
    const start = getStart(ctx.Fence[0]);
    let end;
    if (ctx.Fence[1] && !ctx.Fence[1].isInsertedInRecovery) {
      end = getEnd(ctx.Fence[1]);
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

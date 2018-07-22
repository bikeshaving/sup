import { createToken, Lexer, Parser } from "chevrotain";
import {
  ContentToken,
  GroupToken,
  ParseError,
  ParseResult,
  Point,
  TagToken,
  TextToken,
  Token,
} from "./types";

const RegularText = createToken({
  name: "RegularText",
  pattern: /[^\\{}|\r\n]+/,
});

const Newline = createToken({
  name: "Newline",
  pattern: /(\r\n|\r|\n)/,
  line_breaks: true,
});

export const tagRegex = /\\([\s\\{}|]|[^\s\\{}|]+)/;

const Tag = createToken({
  name: "Tag",
  pattern: tagRegex,
  line_breaks: true,
});

const LeftCurly = createToken({
  name: "LeftCurly",
  pattern: /{/,
});

const RightCurly = createToken({
  name: "RightCurly",
  pattern: /}/,
});

// equivalent regex for escape group
export const escapeGroupRegex = /(\|+)([^|]+)?(\1\|*)?/;

let prevFence: string | null = null;

const EscapeOpen = createToken({
  name: "EscapeOpen",
  pattern: {
    exec(text, startOffset) {
      let fence = "";
      let offset = startOffset;
      while (text[offset] === "|") {
        fence += text[offset];
        offset += 1;
      }
      if (fence === "") {
        return null as any;
      }
      prevFence = fence;
      return [fence] as any;
    },
  },
  line_breaks: false,
  start_chars_hint: ["|"],
  push_mode: "escape",
});

const EscapeContents = createToken({
  name: "EscapeContents",
  pattern: {
    exec(text, startOffset) {
      let nextFence = "";
      let contents = "";
      let offset = startOffset;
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
        return null as any;
      }
      return [contents] as any;
    },
  },
  line_breaks: true,
});

const EscapeClose = createToken({
  name: "EscapeClose",
  pattern: {
    exec(text, startOffset) {
      let fence = "";
      let offset = startOffset;
      while (text[offset] === "|") {
        fence += text[offset];
        offset += 1;
      }
      if (prevFence == null || fence.length < prevFence.length) {
        return null as any;
      }
      prevFence = null;
      return [fence] as any;
    },
  },
  line_breaks: false,
  start_chars_hint: ["|"],
  pop_mode: true,
});

const lexer = new Lexer(
  {
    modes: {
      normal: [RegularText, Newline, Tag, LeftCurly, RightCurly, EscapeOpen],
      escape: [EscapeContents, EscapeClose],
    },
    defaultMode: "normal",
  },
  { positionTracking: "full" },
);
function tokenize(text) {
  // NOTE: we need to make sure to reset token function closure between lexes
  // Do not call lexer.tokenize directly.
  prevFence = null;
  return lexer.tokenize(text);
}

class SupParser extends Parser {
  public root = this.RULE("root", () => {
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

  protected tag = this.RULE("tag", () => {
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

  protected groupContents = this.RULE("groupContents", () => {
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

  protected group = this.RULE("group", () => {
    this.CONSUME(LeftCurly);
    this.SUBRULE(this.groupContents);
    this.CONSUME(RightCurly);
  });

  protected escapeGroup = this.RULE("escapeGroup", () => {
    this.CONSUME(EscapeOpen);
    this.CONSUME(EscapeContents);
    this.CONSUME(EscapeClose);
  });

  constructor(input) {
    super(
      input,
      [
        RegularText,
        Newline,
        Tag,
        LeftCurly,
        RightCurly,
        EscapeOpen,
        EscapeContents,
        EscapeClose,
      ],
      { recoveryEnabled: true, outputCst: true },
    );
    this.performSelfAnalysis();
  }
}

const parser = new SupParser([]);

function getStart(token): Point {
  return {
    offset: token.startOffset,
    line: token.startLine,
    column: token.startColumn,
  };
}

function getEnd(token): Point {
  return {
    offset: token.endOffset,
    line: token.endLine,
    column: token.endColumn,
  };
}

function nodeCompare(a: Token, b: Token): number {
  return a.position.start.offset - b.position.start.offset;
}

class JSONSupVisitor extends parser.getBaseCstVisitorConstructor() {
  constructor() {
    super();
    this.validateVisitor();
  }

  protected root(ctx, params): ContentToken[] {
    const texts: TextToken[] = ctx.RegularText
      ? ctx.RegularText.map((t) => ({
          type: "text",
          text: t.image,
          newline: false,
          position: {
            start: getStart(t),
            end: getEnd(t),
          },
        }))
      : [];
    const newlines: TextToken[] = ctx.Newline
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
    const tags: TagToken[] = ctx.tag
      ? ctx.tag.map((t) => this.visit(t, params))
      : [];
    return [...texts, ...newlines, ...tags].sort(nodeCompare);
  }

  protected tag(ctx, params): TagToken {
    const tag = ctx.Tag[0];
    const start = getStart(tag);
    const end = getEnd(tag);
    const groups: GroupToken[] = ctx.group
      ? ctx.group.map((t) => this.visit(t, params))
      : [];
    const escapeGroups: GroupToken[] = ctx.escapeGroup
      ? ctx.escapeGroup.map((t) => this.visit(t, params))
      : [];
    return {
      type: "tag",
      name: tag.image.slice(1),
      text: tag.image,
      groups: [...groups, ...escapeGroups].sort(nodeCompare),
      implicit: false,
      position: { start, end },
    };
  }

  protected group(ctx, params): GroupToken {
    const leftCurly = ctx.LeftCurly[0];
    const contents = this.visit(ctx.groupContents, params);
    const start = getStart(leftCurly);
    let end;
    if (ctx.RightCurly && !ctx.RightCurly[0].isInsertedInRecovery) {
      end = getEnd(ctx.RightCurly[0]);
    } else if (contents.length) {
      end = contents[contents.length - 1].position.end;
    } else {
      end = getEnd(leftCurly);
    }
    return {
      type: "group",
      implicit: false,
      escape: false,
      text: params.input.slice(start.offset, end.offset + 1),
      contents,
      rawContents: contents.length
        ? params.input.slice(
            contents[0].position.start.offset,
            contents[contents.length - 1].position.end.offset + 1,
          )
        : "",
      position: { start, end },
      outputs: {},
    };
  }

  protected groupContents(ctx, params): ContentToken[] {
    const texts: TextToken[] = ctx.RegularText
      ? ctx.RegularText.map((t) => ({
          type: "text",
          text: t.image,
          position: {
            start: getStart(t),
            end: getEnd(t),
          },
        }))
      : [];
    const tags: TagToken[] = ctx.tag
      ? ctx.tag.map((t) => this.visit(t, params))
      : [];
    return [...texts, ...tags].sort(nodeCompare);
  }

  protected escapeGroup(ctx, params): GroupToken {
    let contents;
    if (ctx.EscapeContents) {
      contents = {
        type: "text",
        text: ctx.EscapeContents[0].image,
        position: {
          start: getStart(ctx.EscapeContents[0]),
          end: getEnd(ctx.EscapeContents[0]),
        },
      };
    }
    const start = getStart(ctx.EscapeOpen[0]);
    let end;
    if (ctx.EscapeClose && !ctx.EscapeClose[0].isInsertedInRecovery) {
      end = getEnd(ctx.EscapeClose[0]);
    } else if (contents) {
      end = contents.position.end;
    } else {
      end = getEnd(ctx.EscapeOpen[0]);
    }
    return {
      type: "group",
      implicit: false,
      escape: true,
      text: params.input.slice(start.offset, end.offset + 1),
      contents: contents ? [contents] : [],
      rawContents: contents ? contents.text : "",
      position: { start, end },
      outputs: {},
    };
  }
}

function formatLexerError(error): ParseError {
  const start = {
    offset: error.offset,
    line: error.line,
    column: error.column,
  };
  const end = {
    offset: error.offset + error.length,
    // TODO: figure out if lexer errors can span multiple lines.
    line: error.line,
    column: error.column + error.length,
  };
  return {
    message: error.message,
    position: { start, end },
  };
}

function formatParserError(error): ParseError {
  const start = getStart(error.token);
  const end = error.resyncedTokens.length
    ? getEnd(error.resyncedTokens[error.resyncedTokens.length - 1])
    : getEnd(error.token);
  return {
    message: error.message,
    position: { start, end },
  };
}

const visitor = new JSONSupVisitor();

export function parse(input: string): ParseResult {
  const lexResult = tokenize(input);
  parser.input = lexResult.tokens;
  const result = parser.root();
  const errors = [
    ...lexResult.errors.map(formatLexerError),
    ...parser.errors.map(formatParserError),
  ];
  return { errors, tokens: visitor.visit(result, { input }) };
}

import { createToken, Lexer, Parser } from "chevrotain";

interface Location {
  offset: number;
  line: number;
  col: number;
}

export interface Position {
  start: Location;
  end: Location;
}

export interface AbstractToken {
  type: string;
  position: Position;
  text: string;
}

export interface TextToken extends AbstractToken {
  type: "text";
  newline?: boolean;
}

export interface TagToken extends AbstractToken {
  type: "tag";
  name: string;
  groups: GroupToken[];
  implicit?: boolean;
}

export interface GroupToken extends AbstractToken {
  type: "group" | "escapeGroup";
  contents: ContentToken[];
  rawContents: string;
  implicit?: boolean;
  data?: any;
}

export type ContentToken = TextToken | TagToken;

export type Token = ContentToken | GroupToken;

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
const EscapeFence = createToken({
  name: "EscapeFence",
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
      prevFence = prevFence == null ? fence : null;
      return [fence] as any;
    },
  },
  start_chars_hint: ["|"],
});

const EscapeContents = createToken({
  name: "EscapeContents",
  pattern: {
    exec(text, startOffset) {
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
        return null as any;
      }
      return [contents] as any;
    },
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

const lexer = new Lexer(tokens, { positionTracking: "full" });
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
    this.CONSUME(EscapeFence);
    this.CONSUME(EscapeContents);
    this.CONSUME2(EscapeFence);
  });

  constructor(input) {
    super(input, tokens, { recoveryEnabled: true, outputCst: true });
    this.performSelfAnalysis();
  }
}

const parser = new SupParser([]);

function getStart(token): Location {
  return {
    offset: token.startOffset,
    line: token.startLine - 1,
    col: token.startColumn - 1,
  };
}

function getEnd(token): Location {
  return {
    offset: token.endOffset,
    line: token.endLine - 1,
    col: token.endColumn - 1,
  };
}

function nodeCompare(a: Token, b: Token): number {
  return a.position.start.offset - b.position.start.offset;
}

export function createImplicitTag(
  tagName: string,
  groups: GroupToken[],
  refToken: Token,
): TagToken {
  return {
    type: "tag",
    name: tagName,
    text: refToken.text,
    implicit: true,
    groups,
    position: refToken.position,
  };
}

function getRawContents(contents: ContentToken[]): string {
  return contents
    .map((token) => {
      if (token.type === "text") {
        return token.text;
      } else if (token.type === "tag") {
        return token.text + token.groups.map((group) => group.text).join("");
      }
      const neverToken: never = token;
      throw new Error("non-exhaustive match");
    })
    .join("");
}

export function createImplicitGroup(contents: ContentToken[]): GroupToken {
  if (!contents.length) {
    throw new Error("passed empty array into createImplicitGroup");
  }
  const start = contents[0].position.start;
  const end = contents[contents.length - 1].position.end;
  const text = getRawContents(contents);
  return {
    type: "group",
    text,
    position: { start, end },
    contents,
    rawContents: text,
    implicit: true,
  };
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
    const name = tag.image.slice(1);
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
      text: params.input.slice(start.offset, end.offset + 1),
      contents,
      rawContents: contents.length
        ? params.input.slice(
            contents[0].position.start.offset,
            contents[contents.length - 1].position.end.offset + 1,
          )
        : "",
      position: { start, end },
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
    const start = getStart(ctx.EscapeFence[0]);
    let end;
    if (ctx.EscapeFence[1] && !ctx.EscapeFence[1].isInsertedInRecovery) {
      end = getEnd(ctx.EscapeFence[1]);
    } else if (contents) {
      end = contents.position.end;
    } else {
      end = getEnd(ctx.EscapeFence[0]);
    }
    return {
      type: "escapeGroup",
      text: params.input.slice(start.offset, end.offset + 1),
      contents: contents ? [contents] : [],
      rawContents: contents ? contents.text : "",
      position: { start, end },
    };
  }
}

export interface ParseError {
  message: string;
  position: Position;
}

function formatLexerError(error): ParseError {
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

export interface ParseResult {
  errors: ParseError[];
  tokens: Token[];
}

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

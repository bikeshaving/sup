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

const SupLexer = new Lexer(tokens, { positionTracking: "full" });

function tokenize(text) {
  // NOTE: we need to make sure to reset token function closure between lexes
  // Do not call SupLexer.tokenize directly.
  prevFence = null;
  return SupLexer.tokenize(text);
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

interface Location {
  offset: number;
  line: number;
  col: number;
}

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

function nodeCompare(a, b) {
  return a.position.start.offset - b.position.start.offset;
}

export interface Position {
  start: Location;
  end: Location;
}

export interface AbstractToken {
  type: string;
  position: Position;
}

export interface RootToken extends AbstractToken {
  type: "root";
  contents: Token[];
}

export interface TextToken extends AbstractToken {
  type: "text";
  text: string;
}

export interface GroupToken extends AbstractToken {
  type: "group" | "escapeGroup";
  contents: Token[];
  raw: string;
}

export interface TagToken extends AbstractToken {
  type: "tag";
  name: string;
  groups: GroupToken[];
}

export type Token = RootToken | TextToken | GroupToken | TagToken;

function getTokenRaw(token: Token): string {
  switch (token.type) {
    case "root":
      return getContentsRaw(token.contents);
    case "text":
      return token.text;
    case "tag":
      return "\\" + token.name;
    case "group":
    case "escapeGroup":
      return getContentsRaw(token.contents);
    default:
      const _never: never = token;
      throw new Error("non-exhaustive match");
  }
}

function getContentsRaw(contents: Token[]): string {
  return contents.map((t) => getTokenRaw(t)).join("");
}

class JSONSupVisitor extends parser.getBaseCstVisitorConstructor() {
  constructor() {
    super();
    this.validateVisitor();
  }

  public root(ctx): Token[] {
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

  public tag(ctx): TagToken {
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

  public group(ctx): GroupToken {
    const leftCurly = ctx.LeftCurly[0];
    const contents = this.visit(ctx.groupContents);
    const start = getStart(leftCurly);
    let end;
    if (ctx.RightCurly && !ctx.RightCurly[0].isInsertedInRecovery) {
      end = getEnd(ctx.RightCurly[0]);
    } else if (contents.length) {
      end = contents[contents.length - 1].position.end;
    } else {
      end = start;
    }
    return {
      type: "group",
      raw: getContentsRaw(contents),
      contents,
      position: { start, end },
    };
  }

  public groupContents(ctx): Token[] {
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

  public escapeGroup(ctx): GroupToken {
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
      end = start;
    }
    return {
      type: "escapeGroup",
      raw: contents.text,
      contents: contents ? [contents] : [],
      position: { start, end },
    };
  }
}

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

const visitor = new JSONSupVisitor();

export function parse(text) {
  const lexResult = tokenize(text);
  parser.input = lexResult.tokens;
  const result = parser.root();
  const errors = [
    ...lexResult.errors.map(formatLexerError),
    ...parser.errors.map(formatParserError),
  ];
  return { errors, tokens: visitor.visit(result) };
}

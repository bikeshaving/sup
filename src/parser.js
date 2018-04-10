import { createToken, Lexer, Parser } from "chevrotain";

const RegularText = createToken({
  name: "RegularText",
  pattern: /[^\\{}`\r\n]+/
});
const Newline = createToken({
  name: "Newline",
  pattern: /(\r\n|\r|\n)/,
  line_breaks: true
});
const Tag = createToken({ name: "Tag", pattern: /\\([\s\\{}`]|[^\s\\{}`]+)/ });
const LeftCurly = createToken({ name: "LeftCurly", pattern: /{/ });
const RightCurly = createToken({ name: "RightCurly", pattern: /}/ });

let prevFence = null;
function matchFence(text, startOffset) {
  let fence = "";
  let offset = startOffset;
  // TODO: allow closing fence to have more backticks than opening fence
  while (
    text[offset] === "`" &&
    (prevFence == null || fence.length < prevFence.length)
  ) {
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
  pattern: { exec: matchFence },
  line_breaks: true
});
Fence.LABEL = "'`'";

function matchFencedContents(text, startOffset) {
  let combo = 0;
  let offset = startOffset;
  let contents = "";
  while (
    text[offset] != null &&
    prevFence != null &&
    combo < prevFence.length
  ) {
    if (text[offset] === "`") {
      combo += 1;
    } else {
      combo = 0;
    }
    contents += text[offset];
    offset += 1;
  }
  contents = contents.replace(/`*$/, "");
  if (contents === "") {
    return null;
  }
  return [contents];
}

const FenceContents = createToken({
  name: "FenceContents",
  pattern: { exec: matchFencedContents },
  line_breaks: true
});

const tokens = [
  FenceContents,
  Tag,
  LeftCurly,
  RightCurly,
  Fence,
  RegularText,
  Newline
];

const SupLexer = new Lexer(tokens, {
  // Less position info tracked, reduces verbosity of the playground output.
  positionTracking: "full",
  // Adds tokenClassName property to the output for easier debugging in the playground
  // Do not use this flag in a productive env, as it will hurt performance.
  debug: true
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
      outputCst: true
    });

    this.RULE("document", () => {
      this.MANY(() => {
        this.OR([
          {
            ALT: () => {
              this.CONSUME(RegularText);
            }
          },
          {
            ALT: () => {
              this.CONSUME(Newline);
            }
          },
          {
            ALT: () => {
              this.SUBRULE(this.tag);
            }
          }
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
            }
          },
          {
            ALT: () => {
              this.SUBRULE(this.backtickGroup);
            }
          }
        ]);
      });
    });

    this.RULE("groupContents", () => {
      this.MANY(() => {
        this.OR([
          {
            ALT: () => {
              this.CONSUME(RegularText);
            }
          },
          {
            ALT: () => {
              this.SUBRULE(this.tag);
            }
          }
        ]);
      });
    });

    // TODO: disallow newlines in curly group
    this.RULE("curlyGroup", () => {
      this.CONSUME(LeftCurly);
      this.SUBRULE(this.groupContents);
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
const BaseSupVisitor = parser.getBaseCstVisitorConstructor();

class JSONSupVisitor extends BaseSupVisitor {
  constructor() {
    super();
    this.validateVisitor();
  }

  nodeCompare(a, b) {
    return a.position.start.offset - b.position.start.offset;
  }

  document(ctx) {
    const texts = ctx.RegularText.map(t => {
      return {
        type: "text",
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn
          }
        }
      };
    });
    const newlines = ctx.Newline.map(t => {
      return {
        type: "text",
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn
          }
        }
      };
    });
    const tags = ctx.tag.map(t => this.visit(t));
    return texts
      .concat(newlines)
      .concat(tags)
      .sort(this.nodeCompare);
  }

  tag(ctx) {
    const tagName = ctx.Tag[0];
    const name = tagName.image.slice(1);
    const start = {
      offset: tagName.startOffset,
      line: tagName.startLine,
      col: tagName.startColumn
    };
    const end = {
      offset: tagName.endOffset,
      line: tagName.endLine,
      col: tagName.endColumn
    };
    const curlyGroups = ctx.curlyGroup.map(t => this.visit(t));
    const backtickGroups = ctx.backtickGroup.map(t => this.visit(t));
    const groups = curlyGroups.concat(backtickGroups).sort(this.nodeCompare);
    return {
      type: "tag",
      name,
      groups,
      position: { start, end }
    };
  }

  curlyGroup(ctx) {
    const leftCurly = ctx.LeftCurly[0];
    const rightCurly = ctx.RightCurly[0];
    const contents = this.visit(ctx.groupContents);
    const start = {
      offset: leftCurly.startOffset,
      line: leftCurly.startLine,
      col: leftCurly.startColumn
    };
    let end;
    if (rightCurly != null) {
      end = {
        offset: rightCurly.endOffset,
        line: rightCurly.endLine,
        col: rightCurly.endColumn
      };
    } else if (contents[contents.length - 1] != null) {
      end = contents[contents.length - 1].position.end;
    } else {
      end = start;
    }
    return {
      type: "group",
      contents: this.visit(ctx.groupContents),
      position: { start, end }
    };
  }

  groupContents(ctx) {
    const texts = ctx.RegularText.map(t => {
      return {
        type: "text",
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn
          }
        }
      };
    });
    const tags = ctx.tag.map(t => this.visit(t));
    return texts.concat(tags).sort(this.nodeCompare);
  }

  backtickGroup(ctx) {
    let leftFence = ctx.Fence[0];
    let rightFence = ctx.Fence[1];
    const fenceContents = ctx.FenceContents[0];
    const contents =
      fenceContents != null
        ? [
            {
              type: "text",
              text: fenceContents.image,
              position: {
                start: {
                  offset: fenceContents.startOffset,
                  line: fenceContents.startLine,
                  col: fenceContents.startColumn
                },
                end: {
                  offset: fenceContents.endOffset,
                  line: fenceContents.endLine,
                  col: fenceContents.endColumn
                }
              }
            }
          ]
        : [];
    const start = {
      offset: leftFence.startOffset,
      line: leftFence.startLine,
      col: leftFence.startColumn
    };
    let end;
    if (rightFence != null) {
      end = {
        offset: rightFence.endOffset,
        line: rightFence.endLine,
        col: rightFence.endColumn
      };
      // do I need this?
      if (rightFence.startOffset < leftFence.startOffset) {
        [leftFence, rightFence] = [rightFence, leftFence];
      }
    } else if (fenceContents != null) {
      end = {
        offset: fenceContents.endOffset,
        line: fenceContents.endLine,
        col: fenceContents.endColumn
      };
    } else {
      end = start;
    }
    return {
      type: "group",
      contents,
      position: { start, end }
    };
  }
}

const visitor = new JSONSupVisitor();

export function parse(text) {
  const lexResult = tokenize(text);
  if (lexResult.errors.length > 0) {
    console.warn(lexResult.errors);
  }
  parser.input = lexResult.tokens;
  const result = parser.document();
  if (parser.errors.length > 0) {
    console.warn(parser.errors);
  }
  return visitor.visit(result);
}

import { Point, Position } from "./syntax-tree";

export interface TypedNode<T extends string> extends Record<string, any> {
  type: T;
  position: Position;
  value: string;
}

const START: Point = { offset: 0, line: 1, column: 1 };

// An index-based scanner over an input string. The current position is tracked
// as plain numbers (offset/line/column) and the start of the pending token as a
// mark; tokens are emitted as byte spans, so no Point objects are cloned per
// character. `offset` carries across resumed chunks (seeded from `point`), while
// `index` is local to this chunk's input — this is what lets a lexer resume from
// a line boundary without reprocessing the whole document.
export default class Scanner {
  protected readonly input: string;

  // Current position.
  protected index: number;
  protected offset: number;
  protected line: number;
  protected column: number;

  // Mark: the start of the pending token.
  protected markIndex: number;
  protected markOffset: number;
  protected markLine: number;
  protected markColumn: number;

  constructor(input: string, point: Point = START) {
    this.input = input;
    this.index = 0;
    this.offset = point.offset;
    this.line = point.line;
    this.column = point.column;
    this.markIndex = 0;
    this.markOffset = point.offset;
    this.markLine = point.line;
    this.markColumn = point.column;
  }

  point(): Point {
    return { offset: this.offset, line: this.line, column: this.column };
  }

  peek(): string | undefined {
    return this.input[this.index];
  }

  next(): void {
    if (this.index >= this.input.length) {
      return;
    }
    const ch = this.input[this.index];
    this.index += 1;
    this.offset += 1;
    this.column += 1;
    if ((ch === "\r" && this.input[this.index] !== "\n") || ch === "\n") {
      this.column = 1;
      this.line += 1;
    }
  }

  consumeWhile(test: string | RegExp): string {
    if (typeof test === "string") {
      let result = "";
      let ch = this.peek();
      while (ch) {
        if (
          ch !== test[0] ||
          (test.length > 1 &&
            test !== this.input.slice(this.index, this.index + test.length))
        ) {
          break;
        }
        result += ch;
        this.next();
        ch = this.peek();
      }
      return result;
    }

    // A regex match advances by its whole length without per-character newline
    // handling; the only caller is `nameRegExp`, whose class excludes newlines.
    if (this.peek() == null) {
      return "";
    }
    test.lastIndex = this.index;
    const match = test.exec(this.input);
    if (match != null && match.index === this.index) {
      const result = this.input.slice(this.index, test.lastIndex);
      this.index += result.length;
      this.offset += result.length;
      this.column += result.length;
      return result;
    }
    return "";
  }

  consumeUntil(test: string): string {
    let result = "";
    let ch = this.peek();
    while (ch) {
      if (
        ch === test[0] &&
        (test.length <= 1 ||
          test === this.input.substr(this.index, test.length))
      ) {
        break;
      }
      result += ch;
      this.next();
      ch = this.peek();
    }
    return result;
  }

  reset(): void {
    if (this.markIndex === this.index) {
      return;
    }
    this.markIndex = this.index;
    this.markOffset = this.offset;
    this.markLine = this.line;
    this.markColumn = this.column;
  }

  token<T extends string>(type: T): TypedNode<T> | undefined {
    if (this.markIndex === this.index) {
      return undefined;
    }
    const value = this.input.slice(this.markIndex, this.index);
    const position: Position = {
      start: {
        offset: this.markOffset,
        line: this.markLine,
        column: this.markColumn,
      },
      end: { offset: this.offset, line: this.line, column: this.column },
    };
    this.reset();
    return { type, value, position };
  }
}

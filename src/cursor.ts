import { Point } from "./syntax-tree";
export default class Cursor {
  public index: number = 0;
  /* eslint-disable-next-line no-unused-vars */
  constructor(public readonly input: string, public point: Point) {}

  *[Symbol.iterator]() {
    while (this.index < this.input.length) {
      yield this.next();
    }
  }

  next(): string {
    if (this.index >= this.input.length) {
      throw new Error("Cursor past end of input");
    }
    const ch = this.input[this.index];
    this.index += 1;
    this.point.offset += 1;
    this.point.column += 1;
    if ((ch === "\r" && this.input[this.index] !== "\n") || ch === "\n") {
      this.point.column = 1;
      this.point.line += 1;
    }
    return ch;
  }

  peek(): string | undefined {
    return this.input[this.index];
  }

  done(): boolean {
    return this.index >= this.input.length;
  }

  consumeWhile(test: string | RegExp): string {
    let result = "";
    if (typeof test === "string") {
      while (this.peek() != null && this.peek() === test) {
        result += this.next();
      }
    } else if (test.exec != null) {
      if (test.multiline) {
        throw new Error("Multiline RegExps not supported");
      } else if (!test.global) {
        throw new Error("Non-global RegExps not supported");
      } else if (this.peek() == null) {
        return result;
      }
      test.lastIndex = this.index;
      const match = test.exec(this.input);
      if (match != null && match.index === this.index) {
        result = this.input.slice(this.index, test.lastIndex);
        this.index += result.length;
        this.point.offset += result.length;
        this.point.column += result.length;
      }
    }
    return result;
  }

  consumeUntil(test: string): string {
    let result = "";
    while (this.peek() != null && this.peek() !== test) {
      result += this.next();
    }
    return result;
  }
}

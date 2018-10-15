import { clone } from "lodash";
import { Point, Position } from "./syntax-tree";

export interface TypedNode<T extends string> extends Record<string, any> {
  type: T;
  position: Position;
  value: string;
}

const start: Point = { offset: 0, line: 1, column: 1 };

export default class Cursor implements Iterable<string> {
  protected index: number = 0;
  protected prevIndex: number = 0;
  protected prevPoint: Point;
  constructor(
    /* eslint-disable-next-line no-unused-vars */
    public readonly input: string,
    // TODO: protect point
    public point: Point = clone(start),
  ) {
    this.prevPoint = clone(point);
  }

  *[Symbol.iterator]() {
    while (this.index < this.input.length) {
      yield this.next();
    }
  }

  // TODO: change next method to be in line with iterator
  next(): string {
    if (this.index >= this.input.length) {
      return "";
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

  // TODO: delete this
  done(): boolean {
    return this.index >= this.input.length;
  }

  peek(): string | undefined {
    return this.input[this.index];
  }

  // TODO: string with multiple characters
  consumeWhile(test: string | RegExp): string {
    let result = "";
    if (typeof test === "string") {
      let ch = this.peek();
      while (ch) {
        if (
          ch !== test[0] ||
          this.input.substr(this.index, test.length) !== test
        ) {
          break;
        }
        result += this.next();
        ch = this.peek();
      }
    } else if (test.exec != null) {
      if (test.multiline) {
        throw new Error("Multiline regular expressions not supported");
      } else if (!test.global) {
        throw new Error("Non-global regular expressions not supported");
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
    let ch = this.peek();
    while (ch) {
      if (
        ch === test[0] &&
        this.input.substr(this.index, test.length) === test
      ) {
        break;
      }
      result += this.next();
      ch = this.peek();
    }
    return result;
  }

  token<T extends string>(type: T): TypedNode<T> | undefined {
    if (this.prevIndex === this.index) {
      return;
    }
    const value = this.input.slice(this.prevIndex, this.index);
    const position = {
      start: this.prevPoint,
      end: clone(this.point),
    };
    this.reset();
    return {
      type,
      value,
      position,
    };
  }

  reset(): void {
    if (this.prevIndex === this.index) {
      return;
    }
    this.prevIndex = this.index;
    this.prevPoint = clone(this.point);
  }
}

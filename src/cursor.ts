import { clone } from "lodash";
import { Point, Position } from "./syntax-tree";

export interface TypedNode<T extends string> extends Record<string, any> {
  type: T;
  position: Position;
  value: string;
}

const start: Point = { offset: 0, line: 1, column: 1 };

export default class Cursor implements IterableIterator<string> {
  protected index: number = 0;
  protected prevIndex: number = 0;
  public point: Point;
  protected prevPoint: Point;

  constructor(
    /* eslint-disable-next-line no-unused-vars */
    public readonly input: string,
    point: Point = start,
  ) {
    this.point = clone(point);
    this.prevPoint = clone(point);
  }

  [Symbol.iterator]() {
    return this;
  }

  next() {
    if (this.index >= this.input.length) {
      return ({ done: true } as any) as IteratorResult<string>;
    }
    const ch = this.input[this.index];
    this.index += 1;
    this.point.offset += 1;
    this.point.column += 1;
    if ((ch === "\r" && this.input[this.index] !== "\n") || ch === "\n") {
      this.point.column = 1;
      this.point.line += 1;
    }
    return { value: ch, done: false };
  }

  peek(): string | undefined {
    return this.input[this.index];
  }

  // TODO: deal with matches that extend beyond a single line
  // TODO: use sticky flag instead of global for regexes
  consumeWhile(test: string | RegExp): string {
    let result = "";
    if (typeof test === "string") {
      let ch = this.peek();
      while (ch) {
        if (
          ch !== test[0] ||
          (test.length > 1 &&
            test !== this.input.substr(this.index, test.length))
        ) {
          break;
        }
        result += ch;
        this.next();
        ch = this.peek();
      }
    } else if (test.exec != null) {
      if (!test.global) {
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

  // TODO: deal with matches that extend beyond a single line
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

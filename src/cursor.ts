import clone from "lodash/clone";

import { Point, Position } from "./syntax-tree";

export interface TypedNode<T extends string> extends Record<string, any> {
  type: T;
  position: Position;
  value: string;
}

const start: Point = { offset: 0, line: 1, column: 1 };

export default class Cursor implements IterableIterator<string> {
  protected currentIndex: number = 0;
  protected currentPoint: Point;

  protected prevIndex: number = 0;
  protected prevPoint: Point;

  constructor(protected readonly input: string, point: Point = start) {
    this.currentPoint = clone(point);
    this.prevPoint = clone(point);
  }

  public [Symbol.iterator]() {
    return this;
  }

  public next() {
    if (this.currentIndex >= this.input.length) {
      return ({ done: true } as any) as IteratorResult<string>;
    }
    const ch = this.input[this.currentIndex];
    this.currentIndex += 1;
    this.currentPoint.offset += 1;
    this.currentPoint.column += 1;
    if (
      (ch === "\r" && this.input[this.currentIndex] !== "\n") ||
      ch === "\n"
    ) {
      this.currentPoint.column = 1;
      this.currentPoint.line += 1;
    }
    return { value: ch, done: false };
  }

  public peek(): string | undefined {
    return this.input[this.currentIndex];
  }

  // TODO: deal with matches that extend beyond a single line
  public consumeWhile(test: string | RegExp): string {
    let result = "";
    if (typeof test === "string") {
      let ch = this.peek();
      while (ch) {
        if (
          ch !== test[0] ||
          (test.length > 1 &&
            test !== this.input.substr(this.currentIndex, test.length))
        ) {
          break;
        }
        result += ch;
        this.next();
        ch = this.peek();
      }
    } else if (test.exec != null) {
      if (this.peek() == null) {
        return result;
      }
      test.lastIndex = this.currentIndex;
      const match = test.exec(this.input);
      if (match != null && match.index === this.currentIndex) {
        result = this.input.slice(this.currentIndex, test.lastIndex);
        this.currentIndex += result.length;
        this.currentPoint.offset += result.length;
        this.currentPoint.column += result.length;
      }
    }
    return result;
  }

  // TODO: deal with matches that extend beyond a single line
  public consumeUntil(test: string): string {
    let result = "";
    let ch = this.peek();
    while (ch) {
      if (
        ch === test[0] &&
        (test.length <= 1 ||
          test === this.input.substr(this.currentIndex, test.length))
      ) {
        break;
      }
      result += ch;
      this.next();
      ch = this.peek();
    }
    return result;
  }

  public reset(): void {
    if (this.prevIndex === this.currentIndex) {
      return;
    }
    this.prevIndex = this.currentIndex;
    this.prevPoint = clone(this.currentPoint);
  }

  public point(): Point {
    return clone(this.currentPoint);
  }

  public token<T extends string>(type: T): TypedNode<T> | undefined {
    if (this.prevIndex === this.currentIndex) {
      return;
    }
    const value = this.input.slice(this.prevIndex, this.currentIndex);
    const position = {
      start: clone(this.prevPoint),
      end: clone(this.currentPoint),
    };
    this.reset();
    return {
      type,
      value,
      position,
    };
  }
}

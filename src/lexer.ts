import { clone } from "lodash";
import {
  BoundaryNode,
  ErrorNode,
  LiteralNode,
  NewlineNode,
  Point,
  TagNode,
  TextNode,
} from "./syntax-tree";
import Cursor from "./cursor";

export interface LexerState {
  start: Point;
  escape: string;
  stack: string[];
  partial?: LiteralNode;
}

export default class Lexer implements Iterable<LiteralNode> {
  protected state: LexerState;
  protected cursor: Cursor;
  constructor(public input: string, state?: LexerState) {
    this.cursor = new Cursor(input, state && state.start);
    this.state = state || {
      start: clone(this.cursor.point),
      escape: "",
      stack: [],
    };
  }

  // TODO: pick up from partial parse
  *[Symbol.iterator]() {
    let ch = this.cursor.peek();
    while (ch) {
      if (this.state.escape) {
        yield* this.readEscape();
      } else {
        switch (ch) {
          case "\\": {
            yield* this.readTag();
            break;
          }
          case "{": {
            yield* this.readGroupOpen();
            break;
          }
          case "}": {
            yield* this.readGroupClose();
            break;
          }
          case "|": {
            yield* this.readEscapeOpen();
            break;
          }
          case "\r":
          case "\n": {
            yield* this.readNewline(ch);
            break;
          }
          default: {
            this.cursor.next();
          }
        }
      }
      ch = this.cursor.peek();
    }
    // NOTE: typescript doesn't (yet) allow defining a separate return type for iterators
    // https://github.com/Microsoft/TypeScript/issues/11375#issuecomment-399196169
    return (this.state as any) as LiteralNode;
  }

  protected *flushText(): IterableIterator<TextNode> {
    const node = this.cursor.token("text");
    if (node) {
      yield node;
    }
  }

  private readonly nameRegExp = /([^\s\\{}|]+)/g;
  protected *readTag() {
    yield* this.flushText();
    this.cursor.next();
    this.cursor.consumeWhile(this.nameRegExp);
    this.state.stack.push("tag");
    const node = this.cursor.token("tag") as TagNode;
    node.name = node.value.slice(1);
    yield node;
  }

  protected *readGroupOpen() {
    const mode = this.state.stack[this.state.stack.length - 1];
    if (mode === "tag") {
      this.state.stack.push("group");
      this.cursor.next();
      yield this.cursor.token("boundary") as BoundaryNode;
    } else {
      yield* this.flushText();
      this.cursor.next();
      yield this.cursor.token("error") as ErrorNode;
    }
  }

  protected *readGroupClose() {
    yield* this.flushText();
    this.cursor.next();
    let mode = this.state.stack.pop();
    // example string which would trigger this condition: "\\a{\\b}}"
    if (mode === "tag") {
      mode = this.state.stack.pop();
    }
    if (mode === "group") {
      yield this.cursor.token("boundary") as BoundaryNode;
    } else {
      if (mode) {
        this.state.stack.push(mode);
      }
      yield this.cursor.token("error") as ErrorNode;
    }
  }

  protected *readEscapeOpen() {
    const mode = this.state.stack[this.state.stack.length - 1];
    if (mode === "tag") {
      this.state.escape = this.cursor.consumeWhile("|");
      yield this.cursor.token("boundary") as BoundaryNode;
    } else {
      yield* this.flushText();
      this.cursor.consumeWhile("|");
      yield this.cursor.token("error") as ErrorNode;
    }
  }

  protected *readEscape() {
    this.cursor.consumeUntil(this.state.escape);
    yield* this.flushText();
    this.cursor.consumeWhile("|");
    const node = this.cursor.token("boundary");
    if (node) {
      this.state.escape = "";
      yield node;
    }
  }

  protected *readNewline(ch: string) {
    yield* this.flushText();
    this.cursor.next();
    this.state.stack = [];
    if (ch === "\r" && this.cursor.peek() === "\n") {
      this.cursor.next();
    }
    yield this.cursor.token("newline") as NewlineNode;
  }
}

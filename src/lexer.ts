import clone from "lodash/clone";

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

export type PartialNode = TextNode | TagNode | BoundaryNode;

export interface LexerState {
  point: Point;
  escape: string;
  stack: string[];
  partial?: PartialNode;
}

export interface LexerOptions {
  endOfInput: boolean;
}

// NOTE: typescript doesn't (yet) allow defining a separate return type for iterators so you might see a "(undefined as any) as LiteralNode" hacks. Remove them when this is fixed.
// https://github.com/Microsoft/TypeScript/issues/11375#issuecomment-399196169
export default class Lexer implements Iterable<LiteralNode> {
  public state: LexerState;
  protected options: LexerOptions;
  protected cursor: Cursor;
  constructor(
    public input: string,
    state?: LexerState,
    { endOfInput = true }: Partial<LexerOptions> = {},
  ) {
    this.options = { endOfInput };
    this.cursor = new Cursor(input, state && state.point);
    this.state = state || {
      point: this.cursor.point(),
      escape: "",
      stack: [],
    };
    if (this.state.partial) {
      this.state.partial = clone(this.state.partial);
    }
  }

  public point(): Point {
    return this.cursor.point();
  }

  *[Symbol.iterator]() {
    let partial: PartialNode | undefined = this.state.partial;
    if (partial) {
      switch (partial.type) {
        case "text": {
          break;
        }
        case "tag": {
          partial = this.completeTag(partial);
          this.state.partial = undefined;
          break;
        }
        case "boundary": {
          if (!/\|/.test(partial.value)) {
            throw new Error("Invalid partial boundary node value");
          }
          partial = this.completeEscape(partial);
          this.state.escape = this.state.escape ? partial.value : "";
          this.state.partial = undefined;
          break;
        }
        default: {
          throw new Error("Invalid partial node type");
        }
      }
    }
    let ch = this.cursor.peek();
    while (ch) {
      if (partial && partial.type !== "text") {
        yield partial;
        partial = undefined;
      }
      if (this.state.escape) {
        partial = yield* this.readEscape();
      } else {
        switch (ch) {
          case "\\": {
            partial = yield* this.readTag();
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
            partial = yield* this.readEscapeOpen();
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
    partial = partial || this.cursor.token("text");
    if (partial) {
      if (this.options.endOfInput) {
        yield partial;
      } else {
        this.state.partial = partial;
      }
    }
    this.state.point = this.cursor.point();
    return (this.state as any) as LiteralNode;
  }

  protected flushText(): TextNode | undefined {
    const partial = this.state.partial;
    if (partial && partial.type !== "text") {
      throw new Error("Flushing text when partial type is not text");
    }
    this.state.partial = undefined;
    let node = this.cursor.token("text");
    if (node) {
      if (partial) {
        partial.value += node.value;
        partial.position.end = node.position.end;
        return partial;
      } else {
        return node;
      }
    } else if (partial) {
      return partial;
    }
  }

  private readonly nameRegExp = /([^\s\\{}|]+)/g;

  protected completeTag(partial: TagNode) {
    const name = this.cursor.consumeWhile(this.nameRegExp);
    partial.value += name;
    partial.name += name;
    partial.position.end = this.cursor.point();
    this.cursor.reset();
    return partial;
  }

  protected completeEscape(partial: BoundaryNode) {
    const fence = this.cursor.consumeWhile("|");
    partial.value += fence;
    partial.position.end = this.cursor.point();
    this.cursor.reset();
    return partial;
  }

  protected *readTag() {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.cursor.next();
    this.cursor.consumeWhile(this.nameRegExp);
    this.state.stack.push("tag");
    const node = this.cursor.token("tag") as TagNode;
    node.name = node.value.slice(1);
    return node;
  }

  protected *readGroupOpen() {
    const mode = this.state.stack[this.state.stack.length - 1];
    if (mode === "tag") {
      this.state.stack.push("group");
      this.cursor.next();
      yield this.cursor.token("boundary") as BoundaryNode;
    } else {
      const text = this.flushText();
      if (text) {
        yield text;
      }
      this.cursor.next();
      yield this.cursor.token("error") as ErrorNode;
    }
  }

  protected *readGroupClose() {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.cursor.next();
    let mode = this.state.stack.pop();
    // "\\a{\\b}"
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
      return this.cursor.token("boundary") as BoundaryNode;
    } else {
      const text = this.flushText();
      if (text) {
        yield text;
      }
      this.cursor.consumeWhile("|");
      yield this.cursor.token("error") as ErrorNode;
    }
    return (undefined as any) as LiteralNode;
  }

  protected *readEscape() {
    let fence = "";
    if (this.state.partial) {
      if (this.state.partial.type !== "text") {
        throw new Error("Reading escape when partial type is not text");
      }
      const match = /\|+$/.exec(this.state.partial.value);
      if (match) {
        fence = match[0];
        const len = fence.length;
        this.state.partial.value = this.state.partial.value.slice(0, -len);
        this.state.partial.position.end.offset -= len;
        this.state.partial.position.end.column -= len;
      }
    }
    this.cursor.consumeUntil(this.state.escape.slice(fence.length));
    const start =
      this.state.partial && fence
        ? this.state.partial.position.end
        : this.cursor.point();
    const text = this.flushText();
    if (!text) {
      throw new Error("Reading escape when cursor is exhausted");
    }
    if (this.cursor.peek() != null) {
      yield text;
    } else {
      return text;
    }
    this.cursor.consumeWhile("|");
    const node = this.cursor.token("boundary");
    if (node) {
      node.position.start = start;
      node.value = fence + node.value;
      this.state.escape = "";
      return node;
    }
    return (undefined as any) as LiteralNode;
  }

  protected *readNewline(ch: string) {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.cursor.next();
    this.state.stack = [];
    if (ch === "\r" && this.cursor.peek() === "\n") {
      this.cursor.next();
    }
    yield this.cursor.token("newline") as NewlineNode;
  }
}

import {
  BoundaryNode,
  ErrorNode,
  LiteralNode,
  NewlineNode,
  Point,
  TagNode,
  TextNode,
} from "./syntax-tree";
import Scanner from "./scanner";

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

const nameRegExp = /([^\s\\{}|]+)/g;

// TODO: Not entirely clear why this is an iterator.
export default class Lexer implements Iterable<LiteralNode> {
  input: string;
  protected options: LexerOptions;
  protected scanner: Scanner;
  state: LexerState;
  constructor(
    input: string,
    // By passing a partial node we make parsing resumable.
    state?: LexerState,
    { endOfInput = true }: Partial<LexerOptions> = {},
  ) {
    this.input = input;
    this.options = { endOfInput };
    this.scanner = new Scanner(input, state && state.point);
    this.state = state || {
      point: this.scanner.point(),
      escape: "",
      stack: [],
    };
    if (this.state.partial) {
      this.state.partial = { ...this.state.partial };
    }
  }

  point(): Point {
    return this.scanner.point();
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

    let ch = this.scanner.peek();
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
            this.scanner.next();
          }
        }
      }
      ch = this.scanner.peek();
    }

    partial = partial || this.scanner.token("text");
    if (partial) {
      if (this.options.endOfInput) {
        yield partial;
      } else {
        this.state.partial = partial;
      }
    }
    this.state.point = this.scanner.point();
    return this.state as any as LiteralNode;
  }

  protected flushText(): TextNode | undefined {
    const partial = this.state.partial;
    if (partial && partial.type !== "text") {
      throw new Error("Flushing text when partial type is not text");
    }
    this.state.partial = undefined;
    let node = this.scanner.token("text");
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

  protected completeTag(partial: TagNode) {
    const name = this.scanner.consumeWhile(nameRegExp);
    partial.value += name;
    partial.name += name;
    partial.position.end = this.scanner.point();
    this.scanner.reset();
    return partial;
  }

  protected completeEscape(partial: BoundaryNode) {
    const fence = this.scanner.consumeWhile("|");
    partial.value += fence;
    partial.position.end = this.scanner.point();
    this.scanner.reset();
    return partial;
  }

  protected *readTag() {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.scanner.next();
    this.scanner.consumeWhile(nameRegExp);
    this.state.stack.push("tag");
    const node = this.scanner.token("tag") as TagNode;
    node.name = node.value.slice(1);
    return node;
  }

  protected *readGroupOpen() {
    const mode = this.state.stack[this.state.stack.length - 1];
    if (mode === "tag") {
      this.state.stack.push("group");
      this.scanner.next();
      yield this.scanner.token("boundary") as BoundaryNode;
    } else {
      const text = this.flushText();
      if (text) {
        yield text;
      }
      this.scanner.next();
      yield this.scanner.token("error") as ErrorNode;
    }
  }

  protected *readGroupClose() {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.scanner.next();
    let mode = this.state.stack.pop();
    // "\\a{\\b}"
    if (mode === "tag") {
      mode = this.state.stack.pop();
    }
    if (mode === "group") {
      yield this.scanner.token("boundary") as BoundaryNode;
    } else {
      if (mode) {
        this.state.stack.push(mode);
      }
      yield this.scanner.token("error") as ErrorNode;
    }
  }

  protected *readEscapeOpen() {
    const mode = this.state.stack[this.state.stack.length - 1];
    if (mode === "tag") {
      this.state.escape = this.scanner.consumeWhile("|");
      return this.scanner.token("boundary") as BoundaryNode;
    } else {
      const text = this.flushText();
      if (text) {
        yield text;
      }
      this.scanner.consumeWhile("|");
      yield this.scanner.token("error") as ErrorNode;
    }
    return undefined;
  }

  protected *readEscape(): Generator<
    TextNode,
    TextNode | BoundaryNode | undefined
  > {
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
    this.scanner.consumeUntil(this.state.escape.slice(fence.length));
    const start =
      this.state.partial && fence
        ? this.state.partial.position.end
        : this.scanner.point();
    const text = this.flushText();
    if (!text) {
      throw new Error("Reading escape when scanner is exhausted");
    }
    if (this.scanner.peek() != null) {
      yield text;
    } else {
      return text;
    }
    this.scanner.consumeWhile("|");
    const node = this.scanner.token("boundary");
    if (node) {
      node.position.start = start;
      node.value = fence + node.value;
      this.state.escape = "";
      return node;
    }

    return undefined;
  }

  protected *readNewline(ch: string) {
    const text = this.flushText();
    if (text) {
      yield text;
    }
    this.scanner.next();
    this.state.stack = [];
    if (ch === "\r" && this.scanner.peek() === "\n") {
      this.scanner.next();
    }
    yield this.scanner.token("newline") as NewlineNode;
  }
}

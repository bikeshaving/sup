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

// The characters that carry lexical meaning and so can be backslash-escaped:
// the tag marker, the group braces, and the escape-fence pipe. A backslash
// before one of these emits it as literal text rather than starting a tag.
// (A backslash before whitespace or a newline is a separate concern.)
const ESCAPABLE = new Set(["\\", "{", "}", "|"]);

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
    // Copy the incoming state so lexing never mutates the caller's snapshot: an
    // editor can resume from the same per-line state repeatedly. `stack` and
    // `partial` are the mutable parts; `point` is only ever replaced and
    // `escape` is a string.
    this.state = state
      ? {
          point: state.point,
          escape: state.escape,
          stack: state.stack.slice(),
          // Clone the partial and its position: completing it mutates value and
          // reassigns position.end, which would otherwise reach into the caller's
          // snapshot through the shared nested objects.
          partial: state.partial
            ? {
                ...state.partial,
                position: {
                  start: { ...state.partial.position.start },
                  end: { ...state.partial.position.end },
                },
              }
            : undefined,
        }
      : {
          point: this.scanner.point(),
          escape: "",
          stack: [],
        };
  }

  point(): Point {
    return this.scanner.point();
  }

  *[Symbol.iterator]() {
    let partial: PartialNode | undefined = this.state.partial;
    if (partial) {
      switch (partial.type) {
        case "text": {
          // Carried text stays in state.partial; flushText (at a construct, or
          // at the end of this chunk) folds following text into it. Shadowing it
          // in `partial` too would double-emit it once flushText clears state.
          partial = undefined;
          break;
        }
        case "tag": {
          const escaped = this.scanner.peek();
          if (
            partial.value === "\\" &&
            escaped != null &&
            ESCAPABLE.has(escaped)
          ) {
            // A backslash deferred at the previous chunk boundary turns out to
            // escape a significant character. Undo the speculative "tag" push
            // and emit the escaped character as text.
            this.state.stack.pop();
            this.scanner.next();
            const end = this.scanner.point();
            this.scanner.reset();
            const node: TextNode = {
              type: "text",
              value: escaped,
              position: { start: partial.position.start, end },
            };
            yield node;
            partial = undefined;
          } else {
            partial = this.completeTag(partial);
          }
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

    // A deferred tag/boundary (its name or fence may continue in the next chunk)
    // or mid-fence verbatim content already sits in `partial`, with its preceding
    // text flushed. Otherwise fold any pending text — including a carried text
    // partial — into a single token via flushText, so a chunk boundary never
    // fragments a text run.
    if (!partial) {
      partial = this.flushText();
    }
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
    const escaped = this.scanner.peek();
    if (escaped != null && ESCAPABLE.has(escaped)) {
      // Lexical escape: "\x" for a significant x emits x as literal text. The
      // token spans the source "\x" but its value is the decoded character.
      this.scanner.next();
      const node = this.scanner.token("text") as TextNode;
      node.value = escaped;
      yield node;
      return undefined;
    }
    // Otherwise a tag. The name may be empty — before whitespace or a newline
    // (a distinct concern), or at a chunk boundary where the next character is
    // not yet known; the latter is re-decided on resume (see the iterator).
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

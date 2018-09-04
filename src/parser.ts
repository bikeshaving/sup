import { clone, cloneDeep, last } from "lodash";
import {
  BlockNode,
  ErrorNode,
  GroupNode,
  LineNode,
  ParseError,
  ParseResult,
  Point,
  TagNode,
  TextNode,
} from "./types";

class Cursor {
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

interface ParseState {
  buffer?: TagNode | TextNode;
  parent: LineNode | GroupNode;
  root: BlockNode;
  line: LineNode;
  tagStack: TagNode[];
  escape: string;
  errors: ParseError[];
}

const initialPoint: Point = {
  offset: 0,
  line: 1,
  column: 1,
};

const initialLine: LineNode = {
  type: "line",
  children: [],
  position: {
    start: initialPoint,
    end: initialPoint,
  },
  data: {},
};

const initialRoot: BlockNode = {
  type: "block",
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
  data: {},
  children: [],
};

function readGroupStart(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.buffer == null || state.buffer.type === "text") {
    if (state.buffer != null) {
      state.parent.children.push(state.buffer);
      state.buffer = undefined;
    }
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    state.parent.children.push(error);
    state.errors.push({
      message: 'Unexpected "{"',
      position: { start, end: clone(cursor.point) },
    });
  } else {
    const group: GroupNode = {
      type: "group",
      escape: false,
      children: [],
      position: { start, end: start },
      data: {},
    };
    state.parent = group;
    state.buffer.children.push(group);
    state.tagStack.push(state.buffer);
    state.buffer = undefined;
  }
}

function readGroupEnd(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.buffer != null) {
    state.parent.children.push(state.buffer);
    state.buffer = undefined;
  }
  if (state.tagStack.length) {
    state.buffer = state.tagStack.pop();
    state.parent.position.end = clone(cursor.point);
    state.parent =
      state.tagStack.length && last(state.tagStack).children.length
        ? last(last(state.tagStack).children)
        : state.line;
  } else {
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    state.parent.children.push(error);
    state.errors.push({
      message: 'Unexpected "}"',
      position: { start, end: clone(cursor.point) },
    });
  }
}

const nameRegExp = /([^\s\\{}|]+)/g;
function readTag(cursor: Cursor, state: ParseState) {
  if (state.buffer != null) {
    state.parent.children.push(state.buffer);
    state.buffer = undefined;
  }
  const start = clone(cursor.point);
  cursor.next();
  const name = cursor.consumeWhile(nameRegExp);
  const end = clone(cursor.point);
  state.buffer = {
    type: "tag",
    position: { start, end },
    name,
    children: [],
  };
}

function readEscape(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const value = cursor.consumeWhile("|");
  if (state.buffer == null || state.buffer.type === "text") {
    if (state.buffer != null) {
      state.parent.children.push(state.buffer);
      state.buffer = undefined;
    }
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    state.parent.children.push(error);
    state.errors.push({
      message: `Unexpected "${value}"`,
      position: { start, end: clone(cursor.point) },
    });
    return;
  } else {
    state.escape = value;
    const group: GroupNode = {
      type: "group",
      escape: true,
      children: [],
      position: { start, end: start },
      data: {},
    };
    state.parent = group;
    state.buffer.children.push(group);
    state.tagStack.push(state.buffer);
  }
  const buffer: TextNode = {
    type: "text",
    value: "",
    position: { start: clone(cursor.point), end: clone(cursor.point) },
  };
  state.buffer = buffer;
  while (!cursor.done()) {
    buffer.value += cursor.consumeUntil("|");
    buffer.position.end = clone(cursor.point);
    const escape = cursor.consumeWhile("|");
    if (escape.length >= state.escape.length) {
      state.escape = "";
      state.parent.children.push(buffer);
      state.parent.position.end = clone(cursor.point);
      state.buffer = state.tagStack.pop();
      state.parent =
        state.tagStack.length && last(state.tagStack).children.length
          ? last(last(state.tagStack).children)
          : state.line;
      break;
    } else {
      buffer.value += escape;
      buffer.position.end = clone(cursor.point);
    }
  }
}

function readNewline(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  let value = cursor.next();
  while (state.tagStack.length) {
    if (state.buffer != null) {
      state.parent.children.push(state.buffer);
    }
    state.parent.position.end = clone(cursor.point);
    state.buffer = state.tagStack.pop();
    state.parent =
      state.tagStack.length && last(state.tagStack).children.length
        ? last(last(state.tagStack).children)
        : state.line;
  }
  if (state.buffer != null) {
    state.parent.children.push(state.buffer);
    state.buffer = undefined;
  }
  if (value === "\r" && cursor.peek() === "\n") {
    value += cursor.next();
  }
  state.parent.children.push({
    type: "newline",
    value,
    position: { start, end: clone(cursor.point) },
  });
  state.parent.position.end = clone(cursor.point);
  state.root.children.push(state.line);
  state.line = cloneDeep(initialLine);
  state.line.position.start = clone(cursor.point);
  state.parent = state.line;
}

function readText(cursor: Cursor, state: ParseState) {
  if (state.buffer != null && state.buffer.type === "tag") {
    state.parent.children.push(state.buffer);
    state.buffer = undefined;
  }
  if (state.buffer == null) {
    const start = clone(cursor.point);
    const value = cursor.next();
    const end = clone(cursor.point);
    state.buffer = {
      type: "text",
      value,
      position: { start, end },
    };
  } else {
    const value = cursor.next();
    const end = clone(cursor.point);
    state.buffer.value += value;
    state.buffer.position.end = end;
  }
}

// TODO: pass in parse state
export function parse(input: string): ParseResult {
  const point = clone(initialPoint);
  const cursor = new Cursor(input, point);
  const line: LineNode = cloneDeep(initialLine);
  const state: ParseState = {
    buffer: undefined,
    root: cloneDeep(initialRoot),
    line,
    parent: line,
    tagStack: [],
    errors: [],
    escape: "",
  };
  while (!cursor.done()) {
    const ch = cursor.peek();
    switch (ch) {
      case "\\": {
        readTag(cursor, state);
        break;
      }
      case "{": {
        readGroupStart(cursor, state);
        break;
      }
      case "}": {
        readGroupEnd(cursor, state);
        break;
      }
      case "|": {
        readEscape(cursor, state);
        break;
      }
      case "\r":
      case "\n": {
        readNewline(cursor, state);
        break;
      }
      default: {
        readText(cursor, state);
        break;
      }
    }
  }
  if (state.buffer) {
    state.parent.children.push(state.buffer);
    state.parent.position.end = clone(point);
  }
  if (input.length && !/(\r\n|\r|\n)$/.test(input)) {
    state.root.children.push(state.line);
  }
  state.root.position.end = clone(point);
  return state;
}

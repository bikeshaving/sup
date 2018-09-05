import { clone, cloneDeep, last, merge } from "lodash";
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
  root: BlockNode;
  point: Point;
  tagStack: TagNode[];
  parentStack: (LineNode | GroupNode)[];
  errors: ParseError[];
  escape: string;
  midline: boolean;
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
    start: clone(initialPoint),
    end: clone(initialPoint),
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

const initialState: ParseState = {
  buffer: undefined,
  point: cloneDeep(initialPoint),
  root: cloneDeep(initialRoot),
  tagStack: [],
  parentStack: [cloneDeep(initialLine)],
  errors: [],
  escape: "",
  midline: false,
};

function flushBuffer(state) {
  if (state.buffer != null) {
    last(state.parentStack).children.push(state.buffer);
    state.buffer = undefined;
  }
}

const nameRegExp = /([^\s\\{}|]+)/g;
function readTag(cursor: Cursor, state: ParseState) {
  flushBuffer(state);
  const start = clone(cursor.point);
  cursor.next();
  const name = cursor.consumeWhile(nameRegExp);
  const end = clone(cursor.point);
  const tag: TagNode = {
    type: "tag",
    position: { start, end },
    name,
    children: [],
  };
  state.buffer = tag;
  if (!state.midline) {
    const line = state.parentStack[0] as LineNode;
    line.name = name;
    line.tag = tag;
  }
}

function readGroupStart(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.buffer == null || state.buffer.type === "text") {
    flushBuffer(state);
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    last(state.parentStack).children.push(error);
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
    state.buffer.children.push(group);
    state.tagStack.push(state.buffer);
    state.parentStack.push(group);
    state.buffer = undefined;
  }
}

function readGroupEnd(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const value = cursor.next();
  flushBuffer(state);
  if (state.tagStack.length) {
    state.buffer = state.tagStack.pop();
    const parent = state.parentStack.pop() as GroupNode;
    parent.position.end = clone(cursor.point);
  } else {
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    last(state.parentStack).children.push(error);
    state.errors.push({
      message: 'Unexpected "}"',
      position: { start, end: clone(cursor.point) },
    });
  }
}

function readEscape(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  const escape = cursor.consumeWhile("|");
  if (state.buffer == null || state.buffer.type === "text") {
    flushBuffer(state);
    const error: ErrorNode = {
      type: "error",
      value: escape,
      position: { start, end: clone(cursor.point) },
    };
    last(state.parentStack).children.push(error);
    state.errors.push({
      message: `Unexpected "${escape}"`,
      position: { start, end: clone(cursor.point) },
    });
    return;
  } else {
    state.escape = escape;
    const group: GroupNode = {
      type: "group",
      escape: true,
      children: [],
      position: { start, end: start },
      data: {},
    };
    state.buffer.children.push(group);
    state.tagStack.push(state.buffer);
    state.parentStack.push(group);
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
    const escape1 = cursor.consumeWhile("|");
    if (escape1.length >= state.escape.length) {
      state.escape = "";
      const parent = state.parentStack.pop() as GroupNode;
      parent.children.push(buffer);
      parent.position.end = clone(cursor.point);
      state.buffer = state.tagStack.pop();
      break;
    } else {
      buffer.value += escape1;
      buffer.position.end = clone(cursor.point);
    }
  }
}

function readNewline(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  let value = cursor.next();
  while (state.tagStack.length) {
    flushBuffer(state);
    const parent = state.parentStack.pop() as GroupNode;
    parent.position.end = clone(cursor.point);
    state.buffer = state.tagStack.pop();
  }
  const line = state.parentStack.pop() as LineNode;
  if (state.buffer != null) {
    line.children.push(state.buffer);
    state.buffer = undefined;
  }
  if (value === "\r" && cursor.peek() === "\n") {
    value += cursor.next();
  }
  line.children.push({
    type: "newline",
    value,
    position: { start, end: clone(cursor.point) },
  });
  line.position.end = clone(cursor.point);
  state.root.children.push(line);
  const line1 = cloneDeep(initialLine);
  line1.position.start = clone(cursor.point);
  line1.position.end = clone(cursor.point);
  state.parentStack.push(line1);
}

function readText(cursor: Cursor, state: ParseState) {
  if (state.buffer != null && state.buffer.type === "tag") {
    flushBuffer(state);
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
    const buffer = state.buffer as TextNode;
    const value = cursor.next();
    const end = clone(cursor.point);
    buffer.value += value;
    buffer.position.end = end;
  }
}

const parseOptions = { eof: true };
export function parse(
  input: string,
  state: ParseState = initialState,
  options?,
): ParseResult {
  state = cloneDeep(state);
  const cursor = new Cursor(input, state.point);
  options = merge({}, parseOptions, options);
  while (!cursor.done()) {
    const ch = cursor.peek() as string;
    switch (ch) {
      case "\\": {
        readTag(cursor, state);
        state.midline = true;
        break;
      }
      case "{": {
        readGroupStart(cursor, state);
        state.midline = true;
        break;
      }
      case "}": {
        readGroupEnd(cursor, state);
        state.midline = true;
        break;
      }
      case "|": {
        readEscape(cursor, state);
        state.midline = true;
        break;
      }
      case "\r":
      case "\n": {
        readNewline(cursor, state);
        state.midline = false;
        break;
      }
      default: {
        readText(cursor, state);
        state.midline = state.midline || !!ch.trim();
        break;
      }
    }
  }
  if (options.eof) {
    const line = state.parentStack.pop() as LineNode;
    if (state.buffer) {
      line.children.push(state.buffer);
      line.position.end = clone(cursor.point);
    }
    if (input.length && !/(\r\n|\r|\n)$/.test(input)) {
      state.root.children.push(line);
    }
    state.root.position.end = clone(cursor.point);
  }
  return state;
}

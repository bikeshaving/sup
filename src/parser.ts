import { clone, cloneDeep } from "lodash";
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
import Cursor from "./cursor";
import Scope from "./scope";

interface ParseScopeData {
  tag?: TagNode;
  current: LineNode | GroupNode;
}

interface ParseState {
  buffer?: TagNode | TextNode;
  root: BlockNode;
  point: Point;
  scope: Scope<ParseScopeData>;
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
  scope: new Scope({ current: cloneDeep(initialLine) }),
  errors: [],
  escape: "",
  midline: false,
};

function flushBuffer(state) {
  if (state.buffer != null) {
    state.scope.get("current").children.push(state.buffer);
    if (state.buffer.type === "tag" && state.scope.parent != null) {
      state.scope = state.scope.parent;
    }
    state.buffer = undefined;
  }
}

const nameRegExp = /([^\s\\{}|]+)/g;
function readTag(cursor: Cursor, state: ParseState) {
  flushBuffer(state);
  const start = clone(cursor.point);
  cursor.next();
  // TODO: handle input ending in the middle of a name
  let name = cursor.consumeWhile(nameRegExp);
  let escape = false;
  if (!name) {
    name = cursor.next();
    escape = true;
  }
  const end = clone(cursor.point);
  const tag: TagNode = {
    type: "tag",
    position: { start, end },
    name,
    children: [],
  };
  if (escape) {
    tag.escape = true;
  }
  state.buffer = tag;
  if (!state.midline) {
    const line = state.scope.get("current") as LineNode;
    line.name = name;
    line.tag = tag;
  }
  state.midline = true;
  state.scope = state.scope.createChildScope({ tag });
}

function readGroupStart(cursor: Cursor, state: ParseState) {
  state.midline = true;
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.buffer == null || state.buffer.type === "text") {
    flushBuffer(state);
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    state.scope.get("current").children.push(error);
    state.errors.push({
      message: 'Unexpected "{"',
      position: { start, end: clone(cursor.point) },
    });
  } else {
    const group: GroupNode = {
      type: "group",
      children: [],
      position: { start, end: start },
      data: {},
    };
    state.buffer.children.push(group);
    state.scope.set("current", group);
    state.buffer = undefined;
  }
}

function readGroupEnd(cursor: Cursor, state: ParseState) {
  state.midline = true;
  const start = clone(cursor.point);
  const value = cursor.next();
  flushBuffer(state);
  if (state.scope.get("tag") != null && state.scope.parent != null) {
    state.scope.get("current").position.end = clone(cursor.point);
    state.scope.delete("current");
    state.buffer = state.scope.get("tag");
  } else {
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    state.scope.get("current").children.push(error);
    state.errors.push({
      message: 'Unexpected "}"',
      position: { start, end: clone(cursor.point) },
    });
  }
}

function readEscapeStart(cursor: Cursor, state: ParseState) {
  state.midline = true;
  const start = clone(cursor.point);
  // TODO: handle input ending in the middle of an escape fence
  const escape = cursor.consumeWhile("|");
  if (state.buffer == null || state.buffer.type === "text") {
    flushBuffer(state);
    const error: ErrorNode = {
      type: "error",
      value: escape,
      position: { start, end: clone(cursor.point) },
    };
    state.scope.get("current").children.push(error);
    state.errors.push({
      message: `Unexpected "${escape}"`,
      position: { start, end: clone(cursor.point) },
    });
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
    state.scope.set("current", group);
    state.buffer = {
      type: "text",
      value: "",
      position: { start: clone(cursor.point), end: clone(cursor.point) },
    };
  }
}

function readEscape(cursor: Cursor, state: ParseState) {
  if (state.buffer == null || state.buffer.type !== "text") {
    throw new Error("Buffer not set to text in escape mode");
  }
  while (!cursor.done()) {
    state.buffer.value += cursor.consumeUntil("|");
    state.buffer.position.end = clone(cursor.point);
    // TODO: handle input ending in the middle of an escape fence
    const escape1 = cursor.consumeWhile("|");
    if (escape1.length >= state.escape.length) {
      state.escape = "";
      const group = state.scope.get("current");
      state.scope.delete("current");
      group.children.push(state.buffer);
      state.buffer = state.scope.get("tag");
      group.position.end = clone(cursor.point);
      break;
    } else {
      state.buffer.value += escape1;
      state.buffer.position.end = clone(cursor.point);
    }
  }
}

function readNewline(cursor: Cursor, state: ParseState) {
  const start = clone(cursor.point);
  let value = cursor.next();
  flushBuffer(state);
  while (state.scope.parent != null) {
    state.scope.get("current").position.end = clone(cursor.point);
    const tag = state.scope.get("tag") as TagNode;
    state.scope = state.scope.parent;
    state.scope.get("current").children.push(tag);
  }
  const line = state.scope.get("current") as LineNode;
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
  state.scope.set("current", line1);
  state.midline = false;
}

function readText(cursor: Cursor, state: ParseState) {
  if (state.buffer != null && state.buffer.type === "tag") {
    flushBuffer(state);
  }
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.buffer == null) {
    const end = clone(cursor.point);
    state.buffer = {
      type: "text",
      value,
      position: { start, end },
    };
  } else {
    const buffer = state.buffer as TextNode;
    buffer.value += value;
    const end = clone(cursor.point);
    buffer.position.end = end;
  }
  state.midline = state.midline || !!value.trim();
}

const parseDefaultOptions = { eof: true };
export function parse(
  input: string,
  state: ParseState = initialState,
  options?,
): ParseResult {
  state = cloneDeep(state);
  const cursor = new Cursor(input, state.point);
  options = Object.assign({}, parseDefaultOptions, options);
  while (!cursor.done()) {
    if (state.escape) {
      readEscape(cursor, state);
      continue;
    }
    const ch = cursor.peek() as string;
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
        readEscapeStart(cursor, state);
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
  if (options.eof) {
    const line = state.scope.get("current") as LineNode;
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

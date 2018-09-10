import { clone, cloneDeep } from "lodash";
import {
  BlockNode,
  ErrorNode,
  GroupNode,
  LineNode,
  Node,
  ParseError,
  ParseResult,
  Point,
  TagNode,
} from "./types";
import Cursor from "./cursor";
import Scope from "./scope";

interface ParseScope {
  path: number[];
  type: Node["type"];
}

interface ParseState {
  root: BlockNode;
  point: Point;
  scope: Scope<ParseScope>;
  errors: ParseError[];
  escape: string;
  sol: boolean;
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
  point: clone(initialPoint),
  root: cloneDeep(initialRoot),
  scope: new Scope({
    path: [],
    type: "block" as "block",
  }),
  errors: [],
  escape: "",
  sol: true,
  midline: false,
};

function getNode(root: BlockNode, path: number[]): Node {
  let node: Node | undefined = root;
  for (const p of path) {
    node = node.children && node.children[p];
    if (node == null) {
      throw new Error(`Node not found for path [${path.join(", ")}]`);
    }
  }
  return node;
}

function startLine(cursor: Cursor, state: ParseState): void {
  const line = cloneDeep(initialLine);
  line.position.start = clone(cursor.point);
  line.position.end = clone(cursor.point);
  state.root.children.push(line);
  state.scope = state.scope.createChildScope(({ path }) => ({
    path: path.concat(state.root.children.length - 1),
    type: "line",
  }));
  state.sol = false;
}

const nameRegExp = /([^\s\\{}|]+)/g;
function readTag(cursor: Cursor, state: ParseState): void {
  if (state.scope.get("type") === "tag") {
    state.scope = state.scope.parent as Scope<ParseScope>;
    // TODO: call rule for tag and append to output
  }
  const start = clone(cursor.point);
  cursor.next();
  // TODO: handle input ending in the middle of a name
  let name = cursor.consumeWhile(nameRegExp);
  const escape = !name;
  // TODO: guard against end of input throwing exception
  name = name || cursor.next();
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
  const current = getNode(state.root, state.scope.get("path")) as
    | LineNode
    | GroupNode;
  current.children.push(tag);
  state.scope = state.scope.createChildScope(({ path }) => ({
    path: path.concat(current.children.length - 1),
    type: "tag",
  }));
  if (!state.midline) {
    (current as LineNode).name = name;
    (current as LineNode).tag = tag;
  }
  state.midline = true;
}

function readGroupStart(cursor: Cursor, state: ParseState): void {
  state.midline = true;
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.scope.get("type") === "tag") {
    const group: GroupNode = {
      type: "group",
      children: [],
      position: { start, end: start },
      data: {},
    };
    const tag = getNode(state.root, state.scope.get("path")) as TagNode;
    tag.children.push(group);
    state.scope = state.scope.createChildScope(({ path }) => ({
      path: path.concat(tag.children.length - 1),
      type: "group",
    }));
  } else {
    const current = getNode(state.root, state.scope.get("path")) as
      | LineNode
      | GroupNode;
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    current.children.push(error);
    state.errors.push({
      message: 'Unexpected "{"',
      position: { start, end: clone(cursor.point) },
    });
  }
}

function readGroupEnd(cursor: Cursor, state: ParseState): void {
  if (state.scope.get("type") === "tag") {
    state.scope = state.scope.parent as Scope<ParseScope>;
    // TODO: call rule for tag and append to output
  }
  state.midline = true;
  const start = clone(cursor.point);
  const value = cursor.next();
  if (state.scope.get("type") === "group") {
    const group = getNode(state.root, state.scope.get("path")) as GroupNode;
    group.position.end = clone(cursor.point);
    state.scope = state.scope.parent as Scope<ParseScope>;
  } else {
    const current = getNode(state.root, state.scope.get("path")) as
      | LineNode
      | GroupNode;
    const error: ErrorNode = {
      type: "error",
      value,
      position: { start, end: clone(cursor.point) },
    };
    current.children.push(error);
    state.errors.push({
      message: 'Unexpected "}"',
      position: { start, end: clone(cursor.point) },
    });
  }
}

function readEscapeStart(cursor: Cursor, state: ParseState): void {
  state.midline = true;
  const start = clone(cursor.point);
  // TODO: handle input ending in the middle of an escape fence
  const escape = cursor.consumeWhile("|");
  if (state.scope.get("type") === "tag") {
    state.escape = escape;
    const group: GroupNode = {
      type: "group",
      escape: true,
      children: [
        {
          type: "text",
          value: "",
          position: { start: clone(cursor.point), end: clone(cursor.point) },
        },
      ],
      position: { start, end: start },
      data: {},
    };
    const tag = getNode(state.root, state.scope.get("path")) as TagNode;
    tag.children.push(group);
    state.scope = state.scope.createChildScope(({ path }) => ({
      path: path.concat(tag.children.length - 1),
      type: "group",
    }));
  } else {
    const error: ErrorNode = {
      type: "error",
      value: escape,
      position: { start, end: clone(cursor.point) },
    };
    const current = getNode(state.root, state.scope.get("path")) as
      | LineNode
      | GroupNode;
    current.children.push(error);
    state.errors.push({
      message: `Unexpected "${escape}"`,
      position: { start, end: clone(cursor.point) },
    });
  }
}

function readEscape(cursor: Cursor, state: ParseState): void {
  if (state.scope.get("type") !== "group") {
    throw new Error("In escape mode but not in group");
  }
  const group = getNode(state.root, state.scope.get("path")) as GroupNode;
  const buffer = group.children[group.children.length - 1];
  if (!buffer || buffer.type !== "text") {
    throw new Error("In escape mode but buffer is not text");
  }
  while (!cursor.done()) {
    buffer.value += cursor.consumeUntil("|");
    buffer.position.end = clone(cursor.point);
    // TODO: handle input ending in the middle of an escape fence
    const escape1 = cursor.consumeWhile("|");
    if (escape1.length >= state.escape.length) {
      state.escape = "";
      group.position.end = clone(cursor.point);
      state.scope = state.scope.parent as Scope<ParseScope>;
      break;
    } else {
      buffer.value += escape1;
      buffer.position.end = clone(cursor.point);
    }
  }
}

function readNewline(cursor: Cursor, state: ParseState): void {
  const start = clone(cursor.point);
  let value = cursor.next();
  if (value === "\r" && cursor.peek() === "\n") {
    value += cursor.next();
  }
  while (state.scope.parent != null) {
    const current = getNode(state.root, state.scope.get("path"));
    switch (current.type) {
      case "line": {
        current.children.push({
          type: "newline",
          value,
          position: { start, end: clone(cursor.point) },
        });
      }
      // fallthrough
      case "group": {
        current.position.end = clone(cursor.point);
        break;
      }
      // case: "tag" {
      // TODO: call rule for line and append to output
      // TODO: call rule for tag and append to output
      // }
    }
    state.scope = state.scope.parent;
  }
  state.sol = true;
  state.midline = false;
}

function readText(cursor: Cursor, state: ParseState): void {
  const start = clone(cursor.point);
  const value = cursor.next();
  const end = clone(cursor.point);
  if (state.scope.get("type") === "tag") {
    state.scope = state.scope.parent as Scope<ParseScope>;
    // TODO: call rule for tag and append to output
  }
  const current = getNode(state.root, state.scope.get("path")) as
    | LineNode
    | GroupNode;
  let buffer = current.children[current.children.length - 1];
  if (buffer == null || buffer.type !== "text") {
    buffer = {
      type: "text",
      value,
      position: {
        start,
        end,
      },
    };
    current.children.push(buffer);
  } else {
    buffer.value += value;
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
    } else if (state.sol) {
      startLine(cursor, state);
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
    while (state.scope.parent) {
      if (state.scope.get("type") !== "tag") {
        const current = getNode(state.root, state.scope.get("path"));
        current.position.end = clone(cursor.point);
      } else {
        // TODO: call rule for tag and append to output
      }
      state.scope = state.scope.parent;
    }
    state.root.position.end = clone(cursor.point);
  }
  return state;
}

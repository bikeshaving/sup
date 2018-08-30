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
  /* eslint-disable-next-line no-unused-vars */
  constructor(public readonly input: string, public point: Point) {}

  *[Symbol.iterator]() {
    const { input, point } = this;
    while (point.offset < input.length) {
      yield this.next();
    }
  }

  next(): string | undefined {
    const { input, point } = this;
    const ch = input[point.offset];
    point.offset += 1;
    point.column += 1;
    if ((ch === "\r" && input[point.offset] !== "\n") || ch === "\n") {
      point.column = 1;
      point.line += 1;
    }
    return ch;
  }

  peek(): string | undefined {
    const { input, point } = this;
    return input[point.offset];
  }

  consumeWhile(test: string | RegExp): string {
    let result = "";
    if (typeof test === "string") {
      while (this.peek() != null && this.peek() === test) {
        result += this.next();
      }
    } else {
      if (test.multiline) {
        throw new Error("Multline RegExps not supported");
      } else if (!test.global) {
        throw new Error("Non-global RegExps not supported");
      } else if (this.peek() == null) {
        return result;
      }
      const { input, point } = this;
      test.lastIndex = point.offset;
      const match = test.exec(input);
      if (match != null && match.index === point.offset) {
        result = input.slice(point.offset, test.lastIndex);
        point.column = point.column + test.lastIndex - point.offset;
        point.offset = test.lastIndex;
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
  tagStack: TagNode[];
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

export function parse(input: string): ParseResult {
  const point: Point = clone(initialPoint);
  const cursor = new Cursor(input, point);
  const nameRegExp = /([^\s\\{}|]+)/g;
  const errors: ParseError[] = [];
  const root = cloneDeep(initialRoot);
  let escape: string = "";
  let line: LineNode = cloneDeep(initialLine);
  const state: ParseState = {
    buffer: undefined,
    parent: line,
    tagStack: [],
  };
  while (point.offset < input.length) {
    if (escape) {
      if (!state.buffer || state.buffer.type === "tag") {
        throw new Error("Buffer not set to text in escape sequence");
      }
      state.buffer.value += cursor.consumeUntil("|");
      state.buffer.position.end = clone(point);
      const escape1 = cursor.consumeWhile("|");
      if (escape1.length >= escape.length) {
        escape = "";
        state.parent.children.push(state.buffer);
        state.parent.position.end = clone(point);
        state.buffer = state.tagStack.pop();
        state.parent =
          state.tagStack.length && last(state.tagStack).children.length
            ? last(last(state.tagStack).children)
            : line;
      } else {
        state.buffer.value += escape1;
        state.buffer.position.end = clone(point);
      }
      continue;
    }
    const start = clone(point);
    const ch = cursor.next() as string;
    switch (ch) {
      case "\\": {
        if (state.buffer != null) {
          state.parent.children.push(state.buffer);
        }
        const name = cursor.consumeWhile(nameRegExp);
        const end = clone(point);
        state.buffer = {
          type: "tag",
          position: { start, end },
          name,
          children: [],
        };
        break;
      }
      case "{": {
        if (state.buffer == null || state.buffer.type === "text") {
          if (state.buffer != null) {
            state.parent.children.push(state.buffer);
            state.buffer = undefined;
          }
          const error: ErrorNode = {
            type: "error",
            value: ch,
            position: { start, end: clone(point) },
          };
          state.parent.children.push(error);
          errors.push({
            message: 'Unexpected "{"',
            position: { start, end: clone(point) },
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
        break;
      }
      case "|": {
        const escape1 = ch + cursor.consumeWhile("|");
        if (state.buffer == null || state.buffer.type === "text") {
          if (state.buffer != null) {
            state.parent.children.push(state.buffer);
            state.buffer = undefined;
          }
          const error: ErrorNode = {
            type: "error",
            value: ch,
            position: { start, end: clone(point) },
          };
          state.parent.children.push(error);
          errors.push({
            message: 'Unexpected "|"',
            position: { start, end: clone(point) },
          });
        } else {
          escape = escape1;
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
          state.buffer = {
            type: "text",
            value: "",
            position: { start: clone(point), end: clone(point) },
          };
        }
        break;
      }
      case "}": {
        if (state.buffer != null) {
          state.parent.children.push(state.buffer);
          state.buffer = undefined;
        }
        if (state.tagStack.length) {
          state.buffer = state.tagStack.pop();
          state.parent.position.end = clone(point);
          state.parent =
            state.tagStack.length && last(state.tagStack).children.length
              ? last(last(state.tagStack).children)
              : line;
        } else {
          const error: ErrorNode = {
            type: "error",
            value: ch,
            position: { start, end: clone(point) },
          };
          state.parent.children.push(error);
          errors.push({
            message: 'Unexpected "}"',
            position: { start, end: clone(point) },
          });
        }
        break;
      }
      case "\r": {
        if (state.buffer != null) {
          state.parent.children.push(state.buffer);
          state.buffer = undefined;
        }
        let value = "\r";
        if (cursor.peek() === "\n") {
          value += cursor.next();
        }
        state.parent.children.push({
          type: "newline",
          value,
          position: { start, end: clone(point) },
        });
        state.parent.position.end = clone(point);
        state.tagStack = [];
        root.children.push(line);
        line = cloneDeep(initialLine);
        line.position.start = clone(point);
        state.parent = line;
        break;
      }
      case "\n": {
        if (state.buffer != null) {
          state.parent.children.push(state.buffer);
          state.buffer = undefined;
        }
        const end = clone(point);
        state.parent.children.push({
          type: "newline",
          value: ch,
          position: { start, end },
        });
        state.parent.position.end = clone(point);
        state.tagStack = [];
        root.children.push(line);
        line = cloneDeep(initialLine);
        line.position.start = clone(point);
        state.parent = line;
        break;
      }
      default: {
        if (state.buffer != null && state.buffer.type === "tag") {
          state.parent.children.push(state.buffer);
          state.buffer = undefined;
        }
        const end = clone(point);
        if (state.buffer == null) {
          state.buffer = {
            type: "text",
            value: ch,
            position: { start, end },
          };
        } else {
          state.buffer.value += ch;
          state.buffer.position.end = end;
        }
        break;
      }
    }
  }
  if (state.buffer) {
    state.parent.children.push(state.buffer);
    state.parent.position.end = clone(point);
  }
  if (input.length && !/(\r\n|\r|\n)$/.test(input)) {
    root.children.push(line);
  }
  root.position.end = clone(point);
  return { root, errors };
}

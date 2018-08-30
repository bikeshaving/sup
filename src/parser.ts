import { clone, cloneDeep } from "lodash";
import {
  BlockNode,
  GroupNode,
  LineNode,
  ParseError,
  ParseResult,
  Point,
  TagNode,
  TextNode,
} from "./types";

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

export function parse(input: string): ParseResult {
  const point: Point = clone(initialPoint);
  const cursor = new Cursor(input, point);
  const nameRegExp = /([^\s\\{}|]+)/g;
  const root: BlockNode = {
    type: "block",
    position: {
      start: clone(point),
      end: clone(point),
    },
    data: {},
    children: [],
  };
  const errors: ParseError[] = [];
  let buffer: TagNode | TextNode | undefined;
  let escape: string = "";
  let line: LineNode = cloneDeep(initialLine);
  line.position.start = clone(point);
  let current: LineNode | GroupNode = line;
  let stack: TagNode[] = [];
  while (point.offset < input.length) {
    if (escape) {
      if (!buffer || buffer.type === "tag") {
        throw new Error("Buffer not set to text in escape sequence");
      }
      buffer.value += cursor.consumeUntil("|");
      buffer.position.end = clone(point);
      const escape1 = cursor.consumeWhile("|");
      if (escape1.length >= escape.length) {
        escape = "";
        current.children.push(buffer);
        current.position.end = clone(point);
        buffer = stack.pop();
        current =
          stack.length && stack[stack.length - 1].children.length
            ? stack[stack.length - 1].children[
                stack[stack.length - 1].children.length - 1
              ]
            : line;
      } else {
        buffer.value += escape1;
        buffer.position.end = clone(point);
      }
      continue;
    }
    const start = clone(point);
    const ch = cursor.next() as string;
    switch (ch) {
      case "\\": {
        if (buffer != null) {
          current.children.push(buffer);
        }
        const name = cursor.consumeWhile(nameRegExp);
        const end = clone(point);
        buffer = {
          type: "tag",
          position: { start, end },
          name,
          children: [],
        };
        break;
      }
      case "{": {
        if (buffer == null || buffer.type === "text") {
          const end = clone(point);
          errors.push({
            message: 'Unexpected "{"',
            position: { start, end },
          });
        } else {
          const group: GroupNode = {
            type: "group",
            escape: false,
            children: [],
            position: { start, end: start },
            data: {},
          };
          current = group;
          buffer.children.push(group);
          stack.push(buffer);
          buffer = undefined;
        }
        break;
      }
      case "|": {
        const escape1 = ch + cursor.consumeWhile("|");
        if (buffer == null || buffer.type === "text") {
          const end = clone(point);
          errors.push({
            message: 'Unexpected "|"',
            position: { start, end },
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
          current = group;
          buffer.children.push(group);
          stack.push(buffer);
          buffer = {
            type: "text",
            value: "",
            newline: false,
            position: { start: clone(point), end: clone(point) },
          };
        }
        break;
      }
      case "}": {
        if (buffer != null) {
          current.children.push(buffer);
          buffer = undefined;
        }
        if (stack.length) {
          buffer = stack.pop();
          current.position.end = clone(point);
          current =
            stack.length && stack[stack.length - 1].children.length
              ? stack[stack.length - 1].children[
                  stack[stack.length - 1].children.length - 1
                ]
              : line;
        } else {
          errors.push({
            message: 'Unexpected "}"',
            position: { start, end: clone(point) },
          });
        }
        break;
      }
      case "\r": {
        if (buffer != null) {
          current.children.push(buffer);
          buffer = undefined;
        }
        let value = "\r";
        if (cursor.peek() === "\n") {
          value += cursor.next();
        }
        current.children.push({
          type: "text",
          newline: true,
          value,
          position: { start, end: clone(point) },
        });
        current.position.end = clone(point);
        stack = [];
        root.children.push(line);
        line = cloneDeep(initialLine);
        line.position.start = clone(point);
        current = line;
        break;
      }
      case "\n": {
        if (buffer != null) {
          current.children.push(buffer);
          buffer = undefined;
        }
        const end = clone(point);
        current.children.push({
          type: "text",
          newline: true,
          value: ch,
          position: { start, end },
        });
        current.position.end = clone(point);
        stack = [];
        root.children.push(line);
        line = cloneDeep(initialLine);
        line.position.start = clone(point);
        current = line;
        break;
      }
      default: {
        if (buffer != null && buffer.type === "tag") {
          current.children.push(buffer);
          buffer = undefined;
        }
        const end = clone(point);
        if (buffer == null) {
          buffer = {
            type: "text",
            value: ch,
            newline: false,
            position: { start, end },
          };
        } else {
          buffer.value += ch;
          buffer.position.end = end;
        }
        break;
      }
    }
  }
  if (buffer) {
    current.children.push(buffer);
    current.position.end = clone(point);
  }
  if (input.length && !/(\r\n|\r|\n)$/.test(input)) {
    root.children.push(line);
  }
  root.position.end = clone(point);
  return { root, errors };
}

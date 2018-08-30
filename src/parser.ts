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

const validNameChars = /[^\s\\{}|]/;

export function parse(input: string): ParseResult {
  const point: Point = clone(initialPoint);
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
    const ch = input[point.offset];
    if (escape) {
      if (!buffer || buffer.type === "tag") {
        throw new Error("Buffer not set to text in escape sequence");
      }
      point.offset += 1;
      point.column += 1;
      switch (ch) {
        case "|": {
          let escape1 = "|";
          while (input[point.offset] === "|") {
            point.offset += 1;
            point.column += 1;
            escape1 += "|";
          }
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
          }
          break;
        }
        case "\r": {
          if (input[point.offset] === "\n") {
            point.offset += 1;
            point.column += 1;
          }
        }
        // fallthrough
        case "\n": {
          point.column = 1;
          point.line += 1;
        }
        // fallthrough
        default: {
          buffer.value += ch;
          buffer.position.end.offset = point.offset;
          buffer.position.end.column = point.column;
          buffer.position.end.line = point.line;
        }
      }
      continue;
    }
    const start = clone(point);
    switch (ch) {
      case "\\": {
        if (buffer != null) {
          current.children.push(buffer);
        }
        do {
          point.offset += 1;
          point.column += 1;
        } while (validNameChars.test(input[point.offset]));
        const end = clone(point);
        buffer = {
          type: "tag",
          position: { start, end },
          name: input.slice(start.offset + 1, end.offset),
          children: [],
        };
        break;
      }
      case "{": {
        point.offset += 1;
        point.column += 1;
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
        while (input[point.offset] === "|") {
          point.offset += 1;
          point.column += 1;
        }
        if (buffer == null || buffer.type === "text") {
          const end = clone(point);
          errors.push({
            message: 'Unexpected "|"',
            position: { start, end },
          });
        } else {
          escape = input.slice(start.offset, point.offset);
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
        point.offset += 1;
        point.column += 1;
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
            position: { start: clone(point), end: clone(point) },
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
        point.offset += 1;
        if (input[point.offset] === "\n") {
          value += "\n";
          point.offset += 1;
        }
        point.column = 1;
        point.line += 1;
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
        point.offset += 1;
        point.column = 1;
        point.line += 1;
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
        point.offset += 1;
        point.column += 1;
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

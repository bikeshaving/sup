import { clone, cloneDeep } from "lodash";
import Lexer, { LexerState } from "./lexer";
import {
  GroupNode,
  InlineNode,
  LineNode,
  ParentNode,
  RootNode,
} from "./syntax-tree";

function getNode(root: RootNode, path: number[]): ParentNode | undefined {
  let node: ParentNode | undefined = root;
  for (const p of path) {
    node = node.children && node.children[p];
  }
  return node;
}

export interface ParseState extends LexerState {
  root: RootNode;
  path: number[];
}

export interface ParseOptions {
  endOfInput: boolean;
}

export default function parse(
  input: string,
  state?: ParseState,
  { endOfInput = true }: Partial<ParseOptions> = {},
): ParseState {
  let path = state ? state.path : [0];
  const lexer = new Lexer(input, state, { endOfInput });
  const root: RootNode = state
    ? state.root
    : {
        type: "root",
        children: [],
        position: {
          start: lexer.point(),
          end: lexer.point(),
        },
      };
  let node;
  for (node of lexer) {
    let parent = getNode(root, path);
    if (parent == null) {
      parent = {
        type: "line",
        children: [],
        position: {
          start: clone(node.position.start),
          end: lexer.point(),
        },
      };
      root.children.push(parent);
    }
    switch (node.type) {
      case "text":
      case "error": {
        if (parent.type === "inline") {
          path.pop();
          parent = getNode(root, path);
          //parent.position.end = node.position.end;
        }
        if (parent == null) {
          throw new Error("Parent node not found");
        } else if (parent.type !== "line" && parent.type !== "group") {
          throw new Error(
            `Expected node type to be "line" or "group" but found "${
              parent.type
            }"`,
          );
        }
        parent.children.push(node);
        parent.position.end = clone(node.position.end);
        break;
      }
      case "tag": {
        if (parent.type === "inline") {
          path.pop();
          parent = getNode(root, path);
        }
        if (parent == null) {
          throw new Error("Parent node not found");
        } else if (parent.type !== "line" && parent.type !== "group") {
          throw new Error(
            `Expected node type to be "line" or "group" but found "${
              parent.type
            }"`,
          );
        }
        const inline: InlineNode = {
          type: "inline",
          children: [],
          // tag: node,
          // TODO: delete
          name: node.name,
          position: cloneDeep(node.position),
        };
        parent.children.push(inline);
        parent.position.end = clone(node.position.end);
        path.push(parent.children.length - 1);
        break;
      }
      case "boundary": {
        if (parent.type === "group") {
          // parent.close = node;
          parent.position.end = clone(node.position.end);
          path.pop();
        } else {
          if (parent.type !== "inline") {
            throw new Error(
              `Expected node type to be "inline" but found "${parent.type}"`,
            );
          }
          if (node.value === "}") {
            // parent.close = node;
            // parent.position.end = clone(node.position.end);
            path.pop();
            parent = getNode(root, path) as GroupNode;
            parent.position.end = clone(node.position.end);
            path.pop();
          } else {
            const group: GroupNode = {
              type: "group",
              // open: node,
              children: [],
              position: cloneDeep(node.position),
            };
            if (/\|+/.test(node.value)) {
              group.escape = true;
            }
            parent.children.push(group);
            path.push(parent.children.length - 1);
          }
        }
        break;
      }
      case "newline": {
        while (path.length > 1) {
          if (parent && parent.type !== "inline") {
            // TODO: change this to start:
            parent.position.end = clone(node.position.end);
          }
          path.pop();
          parent = getNode(root, path);
        }
        const line: LineNode = root.children[root.children.length - 1];
        line.children.push(node);
        line.position.end = clone(node.position.end);
        path[0] += 1;
        break;
      }
    }
  }
  if (root.children.length) {
    root.position.end = clone(
      root.children[root.children.length - 1].position.end,
    );
  }
  return { ...lexer.state, root, path };
}

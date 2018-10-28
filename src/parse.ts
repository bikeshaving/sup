import {
  GroupNode,
  InlineNode,
  LineNode,
  ParentNode,
  RootNode,
} from "./syntax-tree";
import Lexer, { LexerState } from "./lexer";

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
  for (const node of lexer) {
    let parent = getNode(root, path);
    if (parent == null) {
      parent = {
        type: "line",
        children: [],
        position: {
          start: node.position.start,
          end: node.position.end,
        },
      };
      root.children.push(parent);
    }
    switch (node.type) {
      case "text":
      case "error": {
        // "\\a "
        if (parent.type === "inline") {
          parent.position.end = node.position.start;
          path.pop();
          parent = getNode(root, path) as LineNode | GroupNode;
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
        parent.position.end = node.position.end;
        break;
      }
      case "tag": {
        // "\\a\\b"
        if (parent.type === "inline") {
          parent.position.end = node.position.start;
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
          tag: node,
          position: {
            start: node.position.start,
            end: node.position.end,
          },
        };
        parent.children.push(inline);
        parent.position.end = node.position.end;
        path.push(parent.children.length - 1);
        break;
      }
      case "boundary": {
        if (parent.type === "group") {
          parent.close = node;
          parent.position.end = node.position.end;
          path.pop();
        } else {
          if (parent.type !== "inline") {
            throw new Error(
              `Expected node type to be "inline" but found "${parent.type}"`,
            );
          }
          // "\\a{\\b{}}"
          if (node.value === "}") {
            parent.position.end = node.position.start;
            path.pop();
            parent = getNode(root, path) as GroupNode;
            parent.close = node;
            parent.position.end = node.position.end;
            path.pop();
          } else {
            const group: GroupNode = {
              type: "group",
              open: node,
              children: [],
              position: {
                start: node.position.start,
                end: node.position.end,
              },
            };
            if (/\|+/.test(node.value)) {
              group.escape = true;
            }
            parent.children.push(group);
            parent.position.end = node.position.end;
            path.push(parent.children.length - 1);
          }
        }
        break;
      }
      case "newline": {
        while (path.length > 1) {
          parent = getNode(root, path) as ParentNode;
          parent.position.end = node.position.start;
          path.pop();
        }
        const line: LineNode = root.children[root.children.length - 1];
        line.children.push(node);
        line.position.end = node.position.end;
        path[0] += 1;
        break;
      }
    }
  }
  if (root.children.length) {
    const line = root.children[root.children.length - 1];
    root.position.end = line.position.end;
  }
  return { ...lexer.state, root, path };
}

import {
  GroupNode,
  InlineNode,
  LineNode,
  ParentNode,
  Point,
  Position,
  RootNode,
} from "./syntax-tree";
import Lexer from "./lexer";

// Build a CST from the lexer's flat token stream. The open ancestry from the
// root down to the deepest unclosed node is held on an explicit stack; the top
// is always the node the next token attaches to. Lines are opened lazily — the
// first token at root (start of input or just after a newline) starts one.
export default function parse(input: string): RootNode {
  const lexer = new Lexer(input);
  const root: RootNode = {
    type: "root",
    children: [],
    position: { start: lexer.point(), end: lexer.point() },
  };

  const stack: ParentNode[] = [root];
  const top = (): ParentNode => stack[stack.length - 1];

  const ensureLine = (position: Position): void => {
    if (top().type === "root") {
      const line: LineNode = {
        type: "line",
        children: [],
        position: { start: position.start, end: position.end },
      };
      root.children.push(line);
      stack.push(line);
    }
  };

  // A tag with no following group ("\a text", "\a\b") closes as soon as the next
  // token that isn't its group arrives.
  const closeDanglingInline = (at: Point): void => {
    if (top().type === "inline") {
      top().position.end = at;
      stack.pop();
    }
  };

  for (const node of lexer) {
    ensureLine(node.position);
    switch (node.type) {
      case "text":
      case "error": {
        closeDanglingInline(node.position.start);
        const parent = top() as LineNode | GroupNode;
        parent.children.push(node);
        parent.position.end = node.position.end;
        break;
      }
      case "tag": {
        closeDanglingInline(node.position.start);
        const parent = top() as LineNode | GroupNode;
        const inline: InlineNode = {
          type: "inline",
          children: [],
          tag: node,
          position: { start: node.position.start, end: node.position.end },
        };
        parent.children.push(inline);
        parent.position.end = node.position.end;
        stack.push(inline);
        break;
      }
      case "boundary": {
        const parent = top();
        if (parent.type === "group") {
          // A closing "}" for the group on top.
          parent.close = node;
          parent.position.end = node.position.end;
          stack.pop();
        } else if (parent.type === "inline") {
          if (node.value === "}") {
            // "\a{\b}" — the "}" closes the dangling inline, then its group.
            parent.position.end = node.position.start;
            stack.pop();
            const group = top() as GroupNode;
            group.close = node;
            group.position.end = node.position.end;
            stack.pop();
          } else {
            // An opening "{" or escape fence "|" starts a group under the tag.
            const group: GroupNode = {
              type: "group",
              open: node,
              children: [],
              position: { start: node.position.start, end: node.position.end },
            };
            if (/\|+/.test(node.value)) {
              group.escape = true;
            }
            parent.children.push(group);
            parent.position.end = node.position.end;
            stack.push(group);
          }
        } else {
          throw new Error(
            `Expected node type to be "group" or "inline" but found "${parent.type}"`,
          );
        }
        break;
      }
      case "newline": {
        while (top().type !== "line") {
          top().position.end = node.position.start;
          stack.pop();
        }
        const line = top() as LineNode;
        line.children.push(node);
        line.position.end = node.position.end;
        stack.pop();
        break;
      }
    }
  }

  if (root.children.length) {
    const line = root.children[root.children.length - 1];
    root.position.end = line.position.end;
  }

  return root;
}

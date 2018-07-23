import { ContentNode, GroupNode, TagNode, Node } from "./types";

export function createImplicitTag(
  tagName: string,
  groups: GroupNode[],
  refNode: Node,
): TagNode {
  let raw;
  /* istanbul ignore else */
  if (refNode.type === "text") {
    raw = refNode.value;
  } else if (refNode.type === "tag" || refNode.type === "group") {
    raw = refNode.raw;
  } else {
    // eslint-disable-next-line
    const neverNode: never = refNode;
    throw new Error("Unexpected node type");
  }

  return {
    type: "tag",
    implicit: true,
    raw,
    position: refNode.position,
    name: tagName,
    children: groups,
  };
}

export function getRawChildren(children: ContentNode[]): string {
  return children
    .map((node) => {
      /* istanbul ignore else */
      if (node.type === "text") {
        return node.value;
      } else if (node.type === "tag") {
        return node.raw + node.children.map((group) => group.raw).join("");
      } else {
        // eslint-disable-next-line
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
    })
    .join("");
}

export function createImplicitGroup(
  children: ContentNode[],
  data: Record<any, string> = {},
): GroupNode {
  if (!children.length) {
    throw new Error("Passed empty array into createImplicitGroup");
  }
  const position = {
    start: children[0].position.start,
    end: children[children.length - 1].position.end,
  };
  const raw = getRawChildren(children);
  return {
    type: "group",
    position,
    implicit: true,
    escape: false,
    raw,
    children,
    rawChildren: raw,
    data,
  };
}

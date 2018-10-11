export interface Point {
  offset: number;
  line: number;
  column: number;
}

export interface Position {
  start: Point;
  end: Point;
}

export interface AbstractNode {
  type: string;
  position: Position;
}

export interface TextNode extends AbstractNode {
  type: "text";
  value: string;
}

export interface NewlineNode extends AbstractNode {
  type: "newline";
  value: string;
}

export interface ErrorNode extends AbstractNode {
  type: "error";
  value: string;
}

export type LiteralNode = TextNode | NewlineNode | ErrorNode;

export interface TagNode extends AbstractNode {
  type: "tag";
  children: GroupNode[];
  name: string;
  escape?: boolean;
}

// TODO: add group start and end as literal nodes
export interface GroupNode extends AbstractNode {
  type: "group";
  children: (LiteralNode | TagNode)[];
  data: Record<string, any>;
  escape?: boolean;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: (LiteralNode | TagNode)[];
  data: Record<string, any>;
  wrapped?: boolean;
}

export interface BlockNode extends AbstractNode {
  type: "block";
  children: LineNode[];
  data: Record<string, any>;
  line?: LineNode;
  name?: string;
}

export type ParentNode = TagNode | GroupNode | LineNode | BlockNode;

export type Node = LiteralNode | ParentNode;

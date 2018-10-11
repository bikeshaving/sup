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

export interface TagNode extends AbstractNode {
  type: "tag";
  value: string;
  name: string;
}

export interface NewlineNode extends AbstractNode {
  type: "newline";
  value: string;
}

// TODO: rename to unexpected?
export interface ErrorNode extends AbstractNode {
  type: "error";
  value: string;
}

export interface BoundaryNode extends AbstractNode {
  type: "boundary";
}

// TODO:
// export type LiteralNode = TextNode | TagNode | NewlineNode | ErrorNode | BoundaryNode;
export type LiteralNode = TextNode | NewlineNode | ErrorNode;

export interface InlineNode extends AbstractNode {
  type: "inline";
  children: GroupNode[];
  name: string;
  escape?: boolean;
}

// TODO: delete data
export interface GroupNode extends AbstractNode {
  type: "group";
  // TODO: add these
  // open: BoundaryNode;
  // close?: BoundaryNode;
  children: (LiteralNode | InlineNode)[];
  data: Record<string, any>;
  escape?: boolean;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: (LiteralNode | InlineNode)[];
  data: Record<string, any>;
  wrapped?: boolean;
}

export interface RootNode extends AbstractNode {
  type: "root";
  children: LineNode[];
  data: Record<string, any>;
}

export type ParentNode = GroupNode | InlineNode | LineNode | RootNode;

export type Node = LiteralNode | ParentNode;

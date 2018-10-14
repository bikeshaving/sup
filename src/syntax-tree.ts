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
  value: string;
}

export type LiteralNode =
  | TextNode
  | TagNode
  | NewlineNode
  | ErrorNode
  | BoundaryNode;

export interface GroupNode extends AbstractNode {
  type: "group";
  // TODO: add these
  // open: BoundaryNode;
  // close?: BoundaryNode;
  children: (LiteralNode | InlineNode)[];
  escape?: boolean;
}

export interface InlineNode extends AbstractNode {
  type: "inline";
  children: GroupNode[];
  // TODO: add tag and remove "name"
  // tag: TagNode;
  name: string;
  escape?: boolean;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: (LiteralNode | InlineNode)[];
}

export interface RootNode extends AbstractNode {
  type: "root";
  children: LineNode[];
}

export type ParentNode = GroupNode | InlineNode | LineNode | RootNode;

export type Node = LiteralNode | ParentNode;

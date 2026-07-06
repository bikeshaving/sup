export interface Point {
  // 0-based index into the input.
  offset: number;
  // 1-based line and column (the input starts at line 1, column 1).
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

export interface TagNode extends AbstractNode {
  type: "tag";
  value: string;
  name: string;
}

export interface BoundaryNode extends AbstractNode {
  type: "boundary";
  value: string;
}

export type LiteralNode =
  | TextNode
  | NewlineNode
  | ErrorNode
  | TagNode
  | BoundaryNode;

type ChildNode = TextNode | NewlineNode | ErrorNode | InlineNode;

export interface GroupNode extends AbstractNode {
  type: "group";
  open: BoundaryNode;
  close?: BoundaryNode;
  children: ChildNode[];
  escape?: boolean;
}

export interface InlineNode extends AbstractNode {
  type: "inline";
  children: GroupNode[];
  tag: TagNode;
  escape?: boolean;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: ChildNode[];
}

export interface RootNode extends AbstractNode {
  type: "root";
  children: LineNode[];
}

export type ParentNode = GroupNode | InlineNode | LineNode | RootNode;

export type Node = LiteralNode | ParentNode;

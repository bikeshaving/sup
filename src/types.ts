import Scope from "./scope";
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

export interface AbstractLiteralNode extends AbstractNode {
  value: string;
}

export interface TextNode extends AbstractLiteralNode {
  type: "text";
}

export interface NewlineNode extends AbstractLiteralNode {
  type: "newline";
}

export interface ErrorNode extends AbstractLiteralNode {
  type: "error";
}

export type LiteralNode = TextNode | NewlineNode | ErrorNode;

export interface BlockNode extends AbstractNode {
  type: "block";
  children: LineNode[];
  data: Record<string, any>;
  line?: LineNode;
  name?: string;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: (LiteralNode | TagNode)[];
  data: Record<string, any>;
  tag?: TagNode;
  name?: string;
  wrapped?: boolean;
}

export interface TagNode extends AbstractNode {
  type: "tag";
  name: string;
  escape?: boolean;
  children: GroupNode[];
}

export interface GroupNode extends AbstractNode {
  type: "group";
  escape?: boolean;
  children: (LiteralNode | TagNode)[];
  data: Record<string, any>;
}

export type ParentNode = BlockNode | LineNode | TagNode | GroupNode;

export type Node = LiteralNode | ParentNode;

export interface ParseError {
  message: string;
  position: Position;
}

export interface RuleState extends Record<string, any> {
  path: string[];
}

export interface OutputBuilder<T, U> {
  truncate?: "beforeMain" | "afterMain" | "aroundMain";
  text(this: Rule, node: LiteralNode, state: RuleState): U;
  tag(this: Rule, node: TagNode, state: RuleState): U;
  line(this: Rule, node: LineNode, state: RuleState): U;
  block(this: Rule, node: BlockNode, state: RuleState): U;
  join(this: Rule, output1: T, output2: U): T;
}

export interface AbstractInterpreter {
  initial: Record<string, any>;
  defaultRule: Rule;
  rootRule: Rule;
  getRule(name: string, path: string[]): Rule | undefined;
  interpret(text: string, state?: RuleState): Record<string, any>;
}

export type RuleType =
  | "default"
  | "inline"
  | "line"
  | "multiline"
  | "revision"
  | "begin"
  | "end"
  | "main";

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  type?: RuleType;
  dataType?: "object" | "array";
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any, any>>>;
  childRules?: PartialRule[];
  consume?(this: Rule, that: Rule | undefined, prev: any): any;
}

export interface Rule {
  interpreter: AbstractInterpreter;
  type: RuleType;
  dataType?: "object" | "array";
  // TODO: fix types b/c default rule doesn’t have a name
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any, any>>;
  childRules: Rule[];
  consume(that: Rule | undefined, prev: any): any;
}

export interface ParseScope {
  path: number[];
  type: Node["type"];
}

export interface PartialParse {
  type: "tag" | "escape";
  start: Point;
  value: string;
}

export interface ParseState {
  point: Point;
  root: BlockNode;
  errors: ParseError[];
  partial?: PartialParse;
  lineTagPath?: number[];
  escape: string;
  sol: boolean;
  midline: boolean;
  scope: Scope<ParseScope>;
}

export interface ParseOptions {
  eof: boolean;
}

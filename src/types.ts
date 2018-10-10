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

export interface BraceNode extends AbstractLiteralNode {
  type: "brace";
}

export interface EscapeFenceNode extends AbstractLiteralNode {
  type: "escapeFence";
}

export type LiteralNode =
  | TextNode
  | NewlineNode
  | ErrorNode
  | BraceNode
  | EscapeFenceNode;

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

export interface ParseError {
  message: string;
  position: Position;
}

export type TruncateStrategy = "beforeMain" | "afterMain" | "aroundMain";

export interface OutputBuilder<T, U> {
  truncate?: TruncateStrategy;
  // TODO: rename to literal?
  text(this: Rule, node: LiteralNode, state: ParseState): U;
  tag(this: Rule, node: TagNode, state: ParseState): U;
  line(this: Rule, node: LineNode, state: ParseState): U;
  block(this: Rule, node: BlockNode, state: ParseState): U;
  join(this: Rule, output1: T, output2: U): T;
}

export interface AbstractInterpreter {
  initial: Record<string, any>;
  defaultRule: Rule;
  rootRule: Rule;
  getRule(name: string, path: string[]): Rule | undefined;
  interpret(text: string): Record<string, any>;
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

export interface PartialParse {
  type: "tag" | "escape";
  start: Point;
  value: string;
}

export interface ParseOptions {
  partial: boolean;
  interpret: boolean;
}

export interface AbstractScope<T> {
  parent?: AbstractScope<T>;
  get<K extends keyof T>(key: K): T[K];
  delete<K extends keyof T>(key: string): void;
  set(data: Partial<T>): void;
  set<K extends keyof T>(key: K, value: T[K]): void;
  update(fn: (data: T) => Partial<T>): void;
  update<K extends keyof T>(key: K, fn: (value: T[K]) => T[K]): void;
  childScope(dataOrFn: Partial<T> | ((T) => Partial<T>)): AbstractScope<T>;
  toObject(): T;
}

export interface ParseScopeData {
  type: string;
  nodePath: number[];
  rulePath: string[];
  name: string | undefined;
  tagPath: number[] | undefined;
  // TODO: clarify type
  data: Record<string, any> | undefined;
  revisionData: Record<string, any> | undefined;
  consumeResult: any;
  begin: boolean;
  main: boolean;
}

export interface ParseState {
  start: Point;
  root: BlockNode;
  errors: ParseError[];
  escape: string;
  lineStarted: boolean;
  lineTaggable: boolean;
  truncate?: Record<string, TruncateStrategy | undefined>;
  scope: AbstractScope<ParseScopeData>;
  partial?: PartialParse;
}

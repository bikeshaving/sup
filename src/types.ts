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
  newline: boolean;
  value: string;
}

export interface RootNode extends AbstractNode {
  type: "root";
  children: LineNode[];
  data: Record<string, any>;
}

export interface LineNode extends AbstractNode {
  type: "line";
  children: (TextNode | TagNode)[];
  data: Record<string, any>;
  tag?: TagNode;
  name?: string;
  wrapped?: boolean;
}

export interface TagNode extends AbstractNode {
  type: "tag";
  name: string;
  children: GroupNode[];
}

export interface GroupNode extends AbstractNode {
  type: "group";
  escape: boolean;
  children: (TextNode | TagNode)[];
  data: Record<string, any>;
}

export type Node = RootNode | LineNode | TextNode | TagNode | GroupNode;

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseResult {
  errors: ParseError[];
  root: RootNode;
}

export interface RuleState extends Record<string, any> {
  midline: boolean;
  path: string[];
}

type ChildStateNode = Pick<
  LineNode | TagNode,
  Exclude<keyof (LineNode | TagNode), "children">
>;

export interface AbstractInterpreter {
  initial: Record<string, any>;
  defaultRule: Rule;
  rootRule: Rule;
  getRule(name: string, path: string[]): Rule | undefined;
  interpret(text: string, state?: RuleState): Record<string, any>;
}

export interface OutputBuilder<T, U> {
  truncate?: "beforeMain" | "afterMain" | "aroundMain";
  tag(this: Rule, node: TagNode, state: RuleState): U;
  text(this: Rule, node: TextNode, state: RuleState): U;
  line(this: Rule, node: LineNode, state: RuleState): U;
  block(this: Rule, node: RootNode | LineNode, state: RuleState): U;
  join(this: Rule, output1: T, output2: U): T;
}

type RuleType =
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
  name?: string;
  aliases?: string[];
  outputs?: Record<string, Partial<OutputBuilder<any, any>>>;
  childRules?: PartialRule[];
  consume?(this: Rule, that: Rule | undefined, prev: any): any;
  textState?(this: Rule, state: RuleState, node: TextNode): RuleState;
  tagState?(this: Rule, state: RuleState, node: TagNode): RuleState;
  lineState?(this: Rule, state: RuleState, node: LineNode): RuleState;
  blockState?(this: Rule, state: RuleState, node: LineNode): RuleState;
  childState?(this: Rule, state: RuleState, node: ChildStateNode): RuleState;
}

export interface Rule {
  interpreter: AbstractInterpreter;
  type: RuleType;
  // default rule doesn’t have a name
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any, any>>;
  childRules: Rule[];
  consume(that: Rule | undefined, prev: any): any;
  textState(state: RuleState, node: TextNode): RuleState;
  tagState(state: RuleState, node: TagNode): RuleState;
  lineState(this: Rule, state: RuleState, node: LineNode): RuleState;
  blockState(this: Rule, state: RuleState, node: LineNode): RuleState;
  childState(state: RuleState, node: ChildStateNode): RuleState;
}

export interface RuleExtension extends Record<string, any> {
  initial: Record<string, any>;
  defaultRule: PartialRule;
  rules: PartialRule[];
}

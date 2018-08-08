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
  children: ContentNode[];
  data: Record<string, any>;
  tag?: TagNode;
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
  children: ContentNode[];
  data: Record<string, any>;
}

export type ContentNode = TextNode | TagNode;

export type Node = RootNode | LineNode | ContentNode | GroupNode;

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

type ChildStateNode = Pick<TagNode, Exclude<keyof TagNode, "children">>;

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
  line(this: Rule, node: LineNode): U;
  block(this: Rule, node: RootNode | LineNode): U;
  join(this: Rule, output1: T, output2: U): T;
}

type RuleType =
  | "default"
  | "inline" // TODO: DELETE
  | "line" // TODO: DELETE
  | "multiline" // TODO: DELETE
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
  consume?(this: Rule, rule: Rule | undefined, state: any): any;
  childState?(this: Rule, state: RuleState, node: ChildStateNode): RuleState;
  textState?(this: Rule, state: RuleState, node: TextNode): RuleState;
  nextState?(this: Rule, state: RuleState, node: TagNode): RuleState;
}

export interface Rule {
  interpreter: AbstractInterpreter;
  type: RuleType;
  // default rule doesn’t have a name
  name?: string;
  aliases: string[];
  outputs: Record<string, OutputBuilder<any, any>>;
  childRules: Rule[];
  consume(rule: Rule | undefined, state: any): any;
  childState(state: RuleState, node: ChildStateNode): RuleState;
  textState(state: RuleState, node: TextNode): RuleState;
  nextState(state: RuleState, node: TagNode): RuleState;
}

export interface RuleExtension extends Record<string, any> {
  initial: Record<string, any>;
  defaultRule: PartialRule;
  rules: PartialRule[];
}

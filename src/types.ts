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

export interface TagNode extends AbstractNode {
  type: "tag";
  implicit: boolean;
  name: string;
  raw: string;
  children: GroupNode[];
}

export type ContentNode = TextNode | TagNode;

export interface GroupNode extends AbstractNode {
  type: "group";
  implicit: boolean;
  escape: boolean;
  raw: string;
  children: ContentNode[];
  rawChildren: string;
  data: Record<string, any>;
}

export type Node = ContentNode | GroupNode;

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseResult {
  errors: ParseError[];
  nodes: ContentNode[];
}

export interface RuleState extends Record<string, any> {
  midline: boolean;
  path: string[];
}

export interface Line {
  name?: string;
  children: ContentNode[];
  rawChildren: string;
  data: Record<string, any>;
}

type ChildStateNode = Pick<TagNode, Exclude<keyof TagNode, "groups">>;

export interface AbstractInterpreter {
  initial: Record<string, any>;
  rules: RuleMap;
  defaultRule: Rule;
  invalidRule: Rule;
  rootRule: Rule;
  getRule(name: string, state: RuleState): Rule;
  splitNodesWith(
    rule: Rule,
    nodes: ContentNode[],
    state: RuleState,
    predicate: (
      prev: ContentNode | undefined,
      next: ContentNode,
      state: RuleState,
    ) => boolean,
  ): [ContentNode[], ContentNode[]];
  interpret(text: string, state?: RuleState): Record<string, any>;
}

export interface OutputBuilder<T, U> {
  truncate?: "beforeMain" | "afterMain" | "aroundMain";
  tag(this: Rule, node: TagNode, state: RuleState): U;
  text(this: Rule, node: TextNode, state: RuleState): U;
  line(this: Rule, line: Line, i: number): U;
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
export interface AbstractPartialRule {
  name?: string;
  outputs?: Record<string, Partial<OutputBuilder<any, any>>>;
  childRules?: PartialRuleMap;
  consume?(
    this: Rule,
    prev: ContentNode | undefined,
    next: ContentNode,
    state: RuleState,
  ): boolean;
  rearrange?(this: Rule, node: TagNode, state: RuleState): TagNode;
  childState?(this: Rule, state: RuleState, node: ChildStateNode): RuleState;
  textState?(this: Rule, state: RuleState, node: TextNode): RuleState;
  nextState?(this: Rule, state: RuleState, node: TagNode): RuleState;
}

export interface PartialDefaultRule extends AbstractPartialRule {
  type?: "default";
}

export interface PartialRule extends AbstractPartialRule {
  type?: Exclude<RuleType, "default">;
}

export interface Rule {
  interpreter: AbstractInterpreter;
  type: RuleType;
  name?: string;
  outputs: Record<string, OutputBuilder<any, any>>;
  childRules: RuleMap;
  consume(
    prev: ContentNode | undefined,
    next: ContentNode,
    state: RuleState,
  ): boolean;
  rearrange(node: TagNode, state: RuleState): TagNode;
  childState(state: RuleState, node: ChildStateNode): RuleState;
  textState(state: RuleState, node: TextNode): RuleState;
  nextState(state: RuleState, node: TagNode): RuleState;
}

export type PartialRuleMap = Record<string, PartialRule>;

export type RuleMap = Record<string, Rule>;

export interface RuleExtension extends Record<string, any> {
  initial: Record<string, any>;
  defaultRule: PartialDefaultRule;
  rules: PartialRuleMap;
}

export interface Point {
  offset: number;
  line: number;
  column: number;
}

export interface Position {
  start: Point;
  end: Point;
}

export interface Token {
  type: "text" | "tag" | "group";
  position: Position;
  text: string;
}

export interface TextToken extends Token {
  type: "text";
  newline: boolean;
}

export interface TagToken extends Token {
  type: "tag";
  implicit: boolean;
  name: string;
  groups: GroupToken[];
}

export type ContentToken = TextToken | TagToken;

export interface GroupToken extends Token {
  type: "group";
  implicit: boolean;
  escape: boolean;
  contents: ContentToken[];
  rawContents: string;
  outputs: Record<string, any>;
}

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseResult {
  errors: ParseError[];
  tokens: ContentToken[];
}

export interface RuleState extends Record<string, any> {
  midline: boolean;
  path: string[];
}

export interface Line {
  name?: string;
  contents: ContentToken[];
  rawContents: string;
  outputs: Record<string, any>;
}

type ChildStateToken = Pick<TagToken, Exclude<keyof TagToken, "groups">>;

export interface AbstractInterpreter {
  initial: Record<string, any>;
  rules: RuleMap;
  defaultRule: Rule;
  invalidRule: Rule;
  rootRule: Rule;
  getRule(name: string, state: RuleState): Rule;
  splitTokensWith(
    rule: Rule,
    tokens: ContentToken[],
    state: RuleState,
    predicate: (
      prev: ContentToken | undefined,
      next: ContentToken,
      state: RuleState,
    ) => boolean,
  ): [ContentToken[], ContentToken[]];
  interpret(text: string, state?: RuleState): Record<string, any>;
}

export interface OutputBuilder<T, U> {
  truncate?: "beforeMain" | "afterMain" | "aroundMain";
  tag(this: Rule, token: TagToken, state: RuleState): U;
  text(this: Rule, token: TextToken, state: RuleState): U;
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
    prev: ContentToken | undefined,
    next: ContentToken,
    state: RuleState,
  ): boolean;
  rearrange?(this: Rule, token: TagToken, state: RuleState): TagToken;
  childState?(this: Rule, state: RuleState, token: ChildStateToken): RuleState;
  textState?(this: Rule, state: RuleState, token: TextToken): RuleState;
  nextState?(this: Rule, state: RuleState, token: TagToken): RuleState;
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
    prev: ContentToken | undefined,
    next: ContentToken,
    state: RuleState,
  ): boolean;
  rearrange(token: TagToken, state: RuleState): TagToken;
  childState(state: RuleState, token: ChildStateToken): RuleState;
  textState(state: RuleState, token: TextToken): RuleState;
  nextState(state: RuleState, token: TagToken): RuleState;
}

export type PartialRuleMap = Record<string, PartialRule>;

export type RuleMap = Record<string, Rule>;

export interface RuleExtension extends Record<string, any> {
  initial: Record<string, any>;
  defaultRule: PartialDefaultRule;
  rules: PartialRuleMap;
}

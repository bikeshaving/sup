// NOTE: Is this circular dependency okay?
import Interpreter from "./interpreter";

export interface Point {
  offset: number;
  line: number;
  column: number;
}

export interface Position {
  start: Point;
  end: Point;
  indent?: number;
}

export interface Token {
  type: "text" | "tag" | "group" | "escapeGroup";
  position: Position;
  text: string;
}

export interface TextToken extends Token {
  type: "text";
  newline: boolean;
}

export interface TagToken extends Token {
  type: "tag";
  name: string;
  groups: GroupToken[];
  implicit: boolean;
}

export type ContentToken = TextToken | TagToken;

export interface GroupToken extends Token {
  type: "group" | "escapeGroup";
  contents: ContentToken[];
  rawContents: string;
  outputs: Record<string, any>;
  implicit: boolean;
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
  midBlock: boolean;
  path: string[];
}

export interface Block {
  name?: string;
  contents: ContentToken[];
  rawContents: string;
  outputs: Record<string, any>;
}

type ruleType =
  | "inline"
  | "block"
  | "multiblock"
  | "revision"
  | "begin"
  | "end"
  | "main";

type ChildStateToken = Pick<TagToken, Exclude<keyof TagToken, "groups">>;

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
  type?: ruleType;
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

export interface Rule {
  interpreter: Interpreter;
  type: ruleType;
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
  defaultRule: PartialRule;
  rules: PartialRuleMap;
}

export interface OutputBuilder<T, U> {
  truncate?: "beforeMain" | "afterMain" | "aroundMain";
  tag(this: Rule, token: TagToken, state: RuleState): U;
  text(this: Rule, token: TextToken, state: RuleState): U;
  block(this: Rule, block: Block, i: number): U;
  join(this: Rule, output1: T, output2: U): T;
}

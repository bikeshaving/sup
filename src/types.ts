import Interpreter from "./interpreter";

export interface Location {
  offset: number;
  line: number;
  col: number;
}

export interface Position {
  start: Location;
  end: Location;
}

export interface Line {
  outputs: { [name: string]: any };
  wrap: boolean;
}

export interface Token {
  type: "text" | "tag" | "group" | "escapeGroup";
  position: Position;
  text: string;
}

export interface TextToken extends Token {
  type: "text";
  newline?: boolean;
}

export interface TagToken extends Token {
  type: "tag";
  name: string;
  groups: GroupToken[];
  implicit?: boolean;
}

export type ContentToken = TextToken | TagToken;

export interface GroupToken extends Token {
  type: "group" | "escapeGroup";
  contents: ContentToken[];
  rawContents: string;
  implicit?: boolean;
  outputs?: any;
}

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseResult {
  errors: ParseError[];
  tokens: ContentToken[];
}

export interface RuleState {
  preventBlock: boolean;
  path: string[];
  [key: string]: any;
}

type ruleType =
  | "inline"
  | "block"
  | "multiline"
  | "revision"
  | "begin"
  | "end"
  | "main";

// TODO: maybe use DeepPartial or something
export interface PartialRule {
  interpreter?: Interpreter;
  type?: ruleType;
  outputs?: { [name: string]: Partial<OutputBuilder<any, any>> };
  childRules?: PartialRuleMap;
  consume?(token: ContentToken, state: RuleState): boolean;
  rearrange?(token: TagToken, state: RuleState): TagToken;
  childState?(state: RuleState, token: TagToken): RuleState;
  textState?(state: RuleState, token: TextToken): RuleState;
  nextState?(state: RuleState, token: TagToken): RuleState;
}

export interface Rule {
  interpreter: Interpreter;
  type: ruleType;
  outputs: { [name: string]: OutputBuilder<any, any> };
  childRules: RuleMap;
  consume(token: ContentToken, state: RuleState): boolean;
  rearrange(token: TagToken, state: RuleState): TagToken;
  childState(state: RuleState, token: TagToken): RuleState;
  textState(state: RuleState, token: TextToken): RuleState;
  nextState(state: RuleState, token: TagToken): RuleState;
}

export interface PartialRuleMap {
  [name: string]: PartialRule;
}

export interface RuleMap {
  [name: string]: Rule;
}

export interface RuleExtension {
  initial: { [name: string]: any };
  defaultRule: PartialRule;
  rules: PartialRuleMap;
}

export interface OutputBuilder<T, U> {
  tag(token: TagToken, state: RuleState): U;
  text(token: TextToken, state: RuleState): U;
  // TODO: restrict line output
  line(output: T, i: number): U;
  join(output1: T, output2: U): T;
}

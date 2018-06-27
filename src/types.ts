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
  data: any;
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
  data?: any;
}

export interface ParseError {
  message: string;
  position: Position;
}

export interface ParseResult {
  errors: ParseError[];
  tokens: ContentToken[];
}

// TODO: maybe use DeepPartial or something
export interface PartialRule {
  interpreter?: Interpreter;
  type?: "inline" | "block" | "multiline" | "revision" | "main";
  outputs?: { [outputName: string]: Partial<OutputBuilder<any>> };
  childRules?: PartialRuleMap;
  group?(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]];
  childState?(state: any, token: TagToken): any;
  textState?(state: any, token: TextToken): any;
  nextState?(state: any, token: TagToken): any;
}

export interface Rule {
  interpreter: Interpreter;
  type: "inline" | "block" | "multiline" | "revision" | "main";
  outputs: { [outputName: string]: OutputBuilder<any> };
  childRules: RuleMap;
  group(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]];
  childState(state: any, token: TagToken): any;
  textState(state: any, token: TextToken): any;
  nextState(state: any, token: TagToken): any;
}

export interface PartialRuleMap {
  [name: string]: PartialRule;
}

export interface RuleMap {
  [name: string]: Rule;
}

export interface RuleExtension {
  initial: any;
  defaultRule: PartialRule;
  rules: PartialRuleMap;
}

export interface OutputBuilder<T> {
  tag(token: TagToken, state: any): T;
  text(token: TextToken, state: any): T;
  // TODO: restrict line output
  line(output: T, i: number): T;
  join(output1: T, output2: T): T;
}

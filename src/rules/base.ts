import { PartialRule, PartialRuleMap } from "../index";

const beginRule: PartialRule = {
  type: "begin",
  name: "begin",
};

const multilineItemRule: PartialRule = {
  type: "multiline",
  name: "-",
  consume(prev, next, state) {
    return (
      next.type !== "tag" || this.interpreter.getRule(next.name, state) !== this
    );
  },
};

const listRule: PartialRule = {
  type: "begin",
  name: "list",
  childRules: {
    "-": multilineItemRule,
  },
};

const endRule: PartialRule = {
  type: "end",
  name: "end",
};

const documentRule: PartialRule = {
  type: "main",
  name: "document",
};

const h1Rule: PartialRule = {
  type: "line",
  name: "h1",
};

const h2Rule: PartialRule = {
  type: "line",
  name: "h2",
};

const h3Rule: PartialRule = {
  type: "line",
  name: "h3",
};

const h4Rule: PartialRule = {
  type: "line",
  name: "h4",
};

const h5Rule: PartialRule = {
  type: "line",
  name: "h5",
};

const h6Rule: PartialRule = {
  type: "line",
  name: "h6",
};

const hrRule: PartialRule = {
  type: "line",
  name: "hr",
};

const strongRule: PartialRule = {
  type: "inline",
  name: "strong",
};

const emRule: PartialRule = {
  type: "inline",
  name: "em",
};

const strikeRule: PartialRule = {
  type: "inline",
  name: "strike",
};

const linkRule: PartialRule = {
  type: "inline",
  name: "link",
};

const imageRule: PartialRule = {
  type: "inline",
  name: "image",
};

const captionRule: PartialRule = {
  type: "revision",
  name: "caption",
};

const stepsRule: PartialRule = {
  type: "multiline",
  name: "steps",
};

const pointsRule: PartialRule = {
  type: "multiline",
  name: "points",
};

const blockquoteRule: PartialRule = {
  type: "multiline",
  name: "blockquote",
};

const codeRule: PartialRule = {
  type: "inline",
  name: "code",
};

const codeblockRule: PartialRule = {
  type: "line",
  name: "codeblock",
  consume() {
    return false;
  },
};

// TODO: how to name escape rules
const escapeRule: PartialRule = {
  type: "inline",
};

export const escapeRules: PartialRuleMap = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": escapeRule,
  "\n": escapeRule,
};

export const rules: PartialRuleMap = {
  begin: beginRule,
  list: listRule,
  end: endRule,
  document: documentRule,
  h1: h1Rule,
  h2: h2Rule,
  h3: h3Rule,
  h4: h4Rule,
  h5: h5Rule,
  h6: h6Rule,
  hr: hrRule,
  b: strongRule,
  i: emRule,
  strike: strikeRule,
  link: linkRule,
  image: imageRule,
  caption: captionRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule,
  ...escapeRules,
};

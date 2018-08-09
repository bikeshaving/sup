import { PartialRule } from "../index";

const beginRule: PartialRule = {
  type: "begin",
  name: "begin",
};

const describeRule: PartialRule = {
  type: "begin",
  name: "describe",
};

const multilineItemRule: PartialRule = {
  type: "multiline",
  name: "-",
  consume(that, beginCount = 1) {
    if (beginCount === 1) {
      if (that == null) {
        return beginCount;
      } else if (that.type === "end" || that === this) {
        return false;
      }
    }
    if (that && that.type === "begin") {
      beginCount += 1;
    } else if (that && that.type === "end") {
      beginCount = Math.max(1, beginCount - 1);
    }
    return beginCount;
  },
};

const listRule: PartialRule = {
  type: "begin",
  name: "list",
  childRules: [multilineItemRule],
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
  name: "b",
};

const emRule: PartialRule = {
  type: "inline",
  name: "i",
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
};

export const escapeRules = [
  { name: "\\", type: "inline" },
  { name: "{", type: "inline" },
  { name: "}", type: "inline" },
  { name: "|", type: "inline" },
  { name: " ", type: "inline" },
  { name: "\n", type: "inline" },
];

export const rules = [
  beginRule,
  describeRule,
  listRule,
  endRule,
  documentRule,
  h1Rule,
  h2Rule,
  h3Rule,
  h4Rule,
  h5Rule,
  h6Rule,
  hrRule,
  strongRule,
  emRule,
  strikeRule,
  linkRule,
  imageRule,
  captionRule,
  stepsRule,
  pointsRule,
  blockquoteRule,
  codeRule,
  codeblockRule,
  ...escapeRules,
];

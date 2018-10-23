import { PartialRule } from "../index";

const beginRule: PartialRule = {
  type: "begin",
  name: "begin",
};

const endRule: PartialRule = {
  type: "end",
  name: "end",
};

const documentRule: PartialRule = {
  type: "main",
  name: "document",
};

const captionRule: PartialRule = {
  type: "revision",
  name: "caption",
};

const multilineItemRule: PartialRule = {
  name: "-",
  consume(name) {
    return name == null || name !== this.name;
  },
};

const stepsRule: PartialRule = {
  name: "steps",
  childRules: [multilineItemRule],
};

const pointsRule: PartialRule = {
  name: "points",
  childRules: [multilineItemRule],
};

export const rules = [
  beginRule,
  endRule,
  documentRule,
  captionRule,
  stepsRule,
  pointsRule,
];

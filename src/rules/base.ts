import { PartialRule } from "../index";

const beginRule: PartialRule = {
  name: "begin",
  collect(name, collection) {
    if (collection == null) {
      return "__begin__";
    } else if (collection === "__end__") {
      return false;
    } else if (name === "end") {
      return "__end__";
    }
    return true;
  },
  getBlockName(line) {
    if (line.inline && line.inline.groups[0]) {
      const name = line.inline.groups[0].contents.text;
      if (name && name.trim()) {
        return name.trim();
      }
    }
    const name = line.contents.text;
    if (name && name.trim()) {
      return name.trim();
    }
  },
};

const endRule: PartialRule = {
  name: "end",
};

const documentRule: PartialRule = {
  name: "document",
  endOutput: true,
};

const captionRule: PartialRule = {
  name: "caption",
  reviseLine: true,
};

const multilineItemRule: PartialRule = {
  name: "-",
  collect(name) {
    return name !== this.name && name !== "end";
  },
};

const stepsRule: PartialRule = {
  name: "steps",
  childRules: [multilineItemRule],
  collect(name, collection) {
    if (collection === "__end__") {
      return false;
    } else if (name === "end") {
      return "__end__";
    }
    return true;
  },
};

const pointsRule: PartialRule = {
  name: "points",
  childRules: [multilineItemRule],
  collect(name, collection) {
    if (collection === "__end__") {
      return false;
    } else if (name === "end") {
      return "__end__";
    }
    return true;
  },
};

export const rules = [
  beginRule,
  endRule,
  documentRule,
  captionRule,
  stepsRule,
  pointsRule,
];

import { PartialRule, PartialRuleMap } from "../index";

export const initial = { text: "" };

export const defaultRule: PartialRule = {
  outputs: {
    text: {
      truncate: "aroundMain",
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.text.trim();
        if (!["default", "inline"].includes("inline")) {
          return children + "\n";
        }
        return children;
      },
      text(node) {
        if (node.newline) {
          return "";
        }
        return node.value;
      },
      line(line) {
        const children = line.data.text.trim();
        if (!children) {
          return "";
        }
        return children + "\n";
      },
      join(a, b) {
        return a + b;
      },
    },
  },
};

const endRule: PartialRule = {
  outputs: {
    text: {
      tag() {
        return "";
      },
    },
  },
};

const escapeRule: PartialRule = {
  outputs: {
    text: {
      tag(node) {
        return node.name;
      },
    },
  },
};

const nonBreakingSpaceRule: PartialRule = {
  outputs: {
    text: {
      tag() {
        return "\u00a0";
      },
    },
  },
};

const lineBreakRule: PartialRule = {
  outputs: {
    text: {
      tag() {
        return "\n";
      },
    },
  },
};

export const escapeRules: PartialRuleMap = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": nonBreakingSpaceRule,
  "\n": lineBreakRule,
};

export const rules: PartialRuleMap = {
  end: endRule,
  ...escapeRules,
};

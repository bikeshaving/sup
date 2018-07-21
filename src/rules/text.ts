import { PartialRule, PartialRuleMap } from "../index";

export const initial = { text: "" };

export const defaultRule: PartialRule = {
  outputs: {
    text: {
      truncate: "aroundMain",
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].outputs.text.trim();
        if (!["default", "inline"].includes("inline")) {
          return children + "\n";
        }
        return children;
      },
      text(token) {
        if (token.newline) {
          return "";
        }
        return token.text;
      },
      line(line) {
        const children = line.outputs.text.trim();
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
      tag(token) {
        return token.name;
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

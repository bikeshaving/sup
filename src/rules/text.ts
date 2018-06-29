import { PartialRule, PartialRuleMap } from "../types";

export const initial = { text: "" };

export const defaultRule: PartialRule = {
  outputs: {
    text: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].outputs.text.trim();
        if (this.type !== "inline") {
          return children + "\n";
        }
        return children;
      },
      text(token) {
        return token.text;
      },
      line(text) {
        if (text.trim()) {
          return text.trim() + "\n";
        }
        return "";
      },
      join(a, b) {
        return a + b;
      },
    },
  },
};

const beginRule: PartialRule = {
  outputs: {
    text: {
      tag(token) {
        const groups = token.groups;
        if (groups.length <= 1) {
          return "\n";
        }
        return groups[groups.length - 1].outputs.text.trim() + "\n";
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
  begin: beginRule,
  end: endRule,
  ...escapeRules,
};

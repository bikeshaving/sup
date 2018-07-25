import { PartialRule } from "../index";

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
  name: "end",
  outputs: {
    text: {
      tag() {
        return "";
      },
    },
  },
};

const escapeRule = {
  outputs: {
    text: {
      tag() {
        return (this as any).name;
      },
    },
  },
};

const nonBreakingSpaceRule: PartialRule = {
  name: " ",
  outputs: {
    text: {
      tag() {
        return "\u00a0";
      },
    },
  },
};

export const escapeRules: PartialRule[] = [
  { ...escapeRule, name: "\\" },
  { ...escapeRule, name: "{" },
  { ...escapeRule, name: "}" },
  { ...escapeRule, name: "|" },
  { ...escapeRule, name: "\n" },
  { ...escapeRule, name: "\n" },
  nonBreakingSpaceRule,
];

export const rules: PartialRule[] = [endRule, ...escapeRules];

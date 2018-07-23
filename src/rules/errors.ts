import { ParseError, PartialRule, PartialRuleMap } from "../index";

export const initial: { errors: ParseError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      truncate: "aroundMain",
      tag(node) {
        const errors: ParseError[] = [];
        if (this === this.interpreter.invalidRule) {
          errors.push({
            message: `"${node.name}" cannot appear here`,
            position: node.position,
          });
        } else if (this === this.interpreter.defaultRule) {
          errors.push({
            message: `Unknown tag "${node.name}"`,
            position: node.position,
          });
        }
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
          errors,
        );
      },
      text() {
        return null;
      },
      line(line) {
        return line.data.errors;
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

const beginRule: PartialRule = {
  outputs: {
    errors: {
      tag(node, state) {
        const errors: ParseError[] = [];
        const childTagRef = node.children[0];
        const childTagName = childTagRef && childTagRef.rawChildren.trim();
        if (childTagName) {
          const childRule = this.interpreter.getRule(childTagName, state);
          if (childRule.type !== "multiline" && childRule.type !== "main") {
            errors.push({
              message: `"${childTagName}" cannot be used with "${node.name}"`,
              position: childTagRef.position,
            });
          } else if (childRule === this.interpreter.defaultRule) {
            errors.push({
              message: `Unknown tag "${childTagName}"`,
              position: childTagRef.position,
            });
          }
        }
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
          errors,
        );
      },
    },
  },
};

export const rules: PartialRuleMap = {
  begin: beginRule,
};

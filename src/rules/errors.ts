import { ParseError, PartialRule, PartialRuleMap } from "../index";

export const initial: { errors: ParseError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      truncate: "aroundMain",
      tag(token) {
        const errors: ParseError[] = [];
        if (this === this.interpreter.invalidRule) {
          errors.push({
            message: `"${token.name}" cannot appear here`,
            position: token.position,
          });
        } else if (this === this.interpreter.defaultRule) {
          errors.push({
            message: `Unknown tag "${token.name}"`,
            position: token.position,
          });
        }
        return token.groups.reduce(
          (newErrors, group) => newErrors.concat(group.outputs.errors || []),
          errors,
        );
      },
      text() {
        return null;
      },
      block(block) {
        return block.outputs.errors;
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
      tag(token, state) {
        const errors: ParseError[] = [];
        const childTagRef = token.groups[0];
        const childTagName = childTagRef && childTagRef.rawContents.trim();
        if (childTagName) {
          const childRule = this.interpreter.getRule(childTagName, state);
          if (childRule.type !== "multiblock" && childRule.type !== "main") {
            errors.push({
              message: `"${childTagName}" cannot be used with "${token.name}"`,
              position: childTagRef.position,
            });
          } else if (childRule === this.interpreter.defaultRule) {
            errors.push({
              message: `Unknown tag "${childTagName}"`,
              position: childTagRef.position,
            });
          }
        }
        return token.groups.reduce(
          (newErrors, group) => newErrors.concat(group.outputs.errors || []),
          errors,
        );
      },
    },
  },
};

export const rules: PartialRuleMap = {
  begin: beginRule,
};

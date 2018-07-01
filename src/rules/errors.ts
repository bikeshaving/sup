import { ParseError, PartialRule } from "../types";

export const initial: { errors: ParseError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      truncate: "aroundMain",
      tag(token) {
        const errors: ParseError[] = [];
        if (this === this.interpreter.preventBlockRule) {
          errors.push({
            message: `"${token.name}" is a block rule and cannot appear here`,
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
      line(errors) {
        return errors;
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

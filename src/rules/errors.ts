import { ParseError, PartialRule } from "../index";

export const initial: { errors: ParseError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      truncate: "aroundMain",
      tag(node, state) {
        const errors: ParseError[] = [];
        if (this === this.interpreter.defaultRule) {
          errors.push({
            message: `Unknown tag "${node.name}"`,
            position: node.position,
          });
        } else if (
          state.midline &&
          !["default", "inline"].includes(this.type)
        ) {
          errors.push({
            message: `"${node.name}" cannot appear here`,
            position: node.position,
          });
        }
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
          errors,
        );
      },
      text() {
        return;
      },
      line(node) {
        return node.data.errors;
      },
      block(node) {
        return node.data.errors;
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

const beginRule: PartialRule = {
  name: "begin",
  outputs: {
    errors: {
      // TODO: throw an error when child rule is not found/incorrect
    },
  },
};

export const rules = [beginRule];

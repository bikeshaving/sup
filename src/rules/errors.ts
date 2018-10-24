import { ParseError, PartialRule } from "../index";

export const initial: { errors: ParseError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      literal() {
        return;
      },
      inline(node) {
        const errors: ParseError[] = [];
        if (!this.name) {
          errors.push({
            message: `Unknown tag "${node.name}"`,
            position: node.position,
          });
        }
        return node.contents.reduce(
          (errors1, group) => errors1.concat(group.contents.errors || []),
          errors,
        );
      },
      line(node) {
        return node.contents.errors;
      },
      block(node) {
        return node.contents.errors;
      },
      // TODO: move this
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

// TODO: reimplement this
// export function checkLineTaggable(node): ParseError[] {
//   if (!state.lineTaggable) {
//     return [
//       {
//         message: `"${node.name}" cannot appear here`,
//         position: node.position,
//       },
//     ];
//   }
//   return [];
// }

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

const h2Rule: PartialRule = {
  name: "h2",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

const h3Rule: PartialRule = {
  name: "h3",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

const h4Rule: PartialRule = {
  name: "h4",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

const h5Rule: PartialRule = {
  name: "h5",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

const h6Rule: PartialRule = {
  name: "h6",
  outputs: {
    errors: {
      inline(node) {
        const errors = [];
        return node.contents.reduce(
          (newErrors, group) => newErrors.concat(group.contents.errors || []),
          errors,
        );
      },
    },
  },
};

export const rules = [
  beginRule,
  h1Rule,
  h2Rule,
  h3Rule,
  h4Rule,
  h5Rule,
  h6Rule,
];

import { ParseError, PartialRule } from "../index";

export const initial: { errors: ParseError[] } = { errors: [] };

export const rootRule: PartialRule = {
  outputs: {
    errors: {
      block(node, state) {
        return state.errors.concat(node.data.errors);
      },
    },
  },
};

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      tag(node) {
        const errors: ParseError[] = [];
        if (!this.name) {
          errors.push({
            message: `Unknown tag "${node.name}"`,
            position: node.position,
          });
        }
        return node.children.reduce(
          (errors1, group) => errors1.concat(group.data.errors || []),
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

export function checkLineTaggable(node, state): ParseError[] {
  if (!state.lineTaggable) {
    return [
      {
        message: `"${node.name}" cannot appear here`,
        position: node.position,
      },
    ];
  }
  return [];
}

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    errors: {
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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
      tag(node, state) {
        const errors = checkLineTaggable(node, state);
        return node.children.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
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

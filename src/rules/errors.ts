import { InlineScope, PartialRule, Position, Scope } from "../index";

export interface InterpreterError {
  message: string;
  position: Position;
}

export const initial: { errors: InterpreterError[] } = { errors: [] };

export const defaultRule: PartialRule = {
  outputs: {
    errors: {
      literal(node, parent) {
        if (node.type === "error") {
          return parent.contents.errors.concat({
            message: `Unexpected "${node.value}"`,
            position: node.position,
          });
        }
        return parent.contents.errors;
      },
      inline(scope, parent) {
        let errors: InterpreterError[] = [];
        if (!this.name) {
          errors.push({
            message: `Unknown tag "${scope.name}"`,
            position: scope.tag.position,
          });
        }
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return parent.contents.errors.concat(errors);
      },
      line(scope, parent) {
        return parent.contents.errors.concat(scope.contents.errors);
      },
      block(scope) {
        return scope.contents.errors;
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

export function checkLineTaggable(
  scope: InlineScope,
  parent: Scope,
): InterpreterError[] {
  if (parent.type !== "line" || !parent.taggable) {
    return [
      {
        message: `"${scope.name}" cannot appear here`,
        position: scope.tag.position,
      },
    ];
  }
  return [];
}

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
      },
    },
  },
};

const h2Rule: PartialRule = {
  name: "h2",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
      },
    },
  },
};

const h3Rule: PartialRule = {
  name: "h3",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
      },
    },
  },
};

const h4Rule: PartialRule = {
  name: "h4",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
      },
    },
  },
};

const h5Rule: PartialRule = {
  name: "h5",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
      },
    },
  },
};

const h6Rule: PartialRule = {
  name: "h6",
  outputs: {
    errors: {
      inline(scope, parent) {
        let errors = checkLineTaggable(scope, parent);
        for (const group of scope.groups) {
          errors = errors.concat(group.contents.errors);
        }
        return errors;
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

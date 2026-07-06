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

// h1–h6 may only lead a line; each reports that plus any errors from its groups.
const headingRule = (n: number): PartialRule => ({
  name: `h${n}`,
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
});

export const rules = [1, 2, 3, 4, 5, 6].map(headingRule);

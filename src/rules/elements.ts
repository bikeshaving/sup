import { OutputBuilder, PartialRule } from "../index";

export interface Element {
  type: string;
  props?: { [name: string]: any };
  children?: (Element | string)[];
}

export interface AbstractElement<T> {
  type: string;
  props?: { [name: string]: any };
  children?: T;
}

export interface ElementRule extends PartialRule {
  outputs?: {
    elements: Partial<OutputBuilder<(Element | string)[]>>;
    [name: string]: Partial<OutputBuilder<any>>;
  };
}

export function trim(els: (Element | string)[]): (Element | string)[] {
  if (!els.length) {
    return els;
  }
  let start = els[0];
  if (typeof start === "string") {
    start = start.trimLeft();
  }
  els = [start, ...els.slice(1)];
  let end = els[els.length - 1];
  if (typeof end === "string") {
    end = end.trimRight();
  }
  els = [...els.slice(0, -1), end];
  return els.filter((el) => el);
}

export function concat(
  els: (Element | string)[],
  els1: Element | string | (Element | string)[],
): (Element | string)[] {
  if (typeof els[els.length - 1] === "string") {
    if (typeof els1 === "string") {
      return [...els.slice(0, -1), els[els.length - 1] + els1];
    } else if (Array.isArray(els1) && typeof els1[0] === "string") {
      return [
        ...els.slice(0, -1),
        ((els[els.length - 1] as string) + els1[0]) as string,
        ...els1.slice(1),
      ];
    }
  }
  return els.concat(els1);
}

export function walk<T>(
  elements: (Element | string)[],
  fn: (walkedElements: (AbstractElement<T> | string)[]) => T,
): T {
  const walkedElements = elements.map((el) => {
    if (typeof el === "string") {
      return el;
    }
    return {
      ...el,
      children: el.children != null ? walk(el.children, fn) : el.children,
    };
  });
  return fn(walkedElements);
}

export const initial = { elements: [] };

export const defaultRule: ElementRule = {
  outputs: {
    elements: {
      literal(node, parent) {
        if (node.type !== "text") {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, node.value);
      },
      inline(scope, parent) {
        const groups = scope.groups;
        if (!groups.length) {
          return parent.contents.elements;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, children);
      },
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        } else if (scope.type === "block") {
          return concat(parent.contents.elements, children);
        }
        return concat(parent.contents.elements, { type: "__line__", children });
      },
      block(scope) {
        return scope.contents.elements;
      },
    },
  },
};

export const rootRule: ElementRule = {
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (scope.name === "document") {
          return children;
        } else if (!children.length) {
          return parent.contents.elements;
        } else if (scope.type === "block") {
          return concat(parent.contents.elements, children);
        }
        return concat(parent.contents.elements, { type: "__line__", children });
      },
    },
  },
};

const h1Rule: ElementRule = {
  name: "h1",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h1", children });
      },
    },
  },
};

const h2Rule: ElementRule = {
  name: "h2",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h2", children });
      },
    },
  },
};

const h3Rule: ElementRule = {
  name: "h3",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h3", children });
      },
    },
  },
};

const h4Rule: ElementRule = {
  name: "h4",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h4", children });
      },
    },
  },
};

const h5Rule: ElementRule = {
  name: "h5",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h5", children });
      },
    },
  },
};

const h6Rule: ElementRule = {
  name: "h6",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "h6", children });
      },
    },
  },
};

const hrRule: ElementRule = {
  name: "hr",
  outputs: {
    elements: {
      inline(_scope, parent) {
        return concat(parent.contents.elements, { type: "hr" });
      },
    },
  },
};

const strongRule: ElementRule = {
  name: "b",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, { type: "strong", children });
      },
    },
  },
};

const emRule: ElementRule = {
  name: "i",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, { type: "em", children });
      },
    },
  },
};

const strikeRule: ElementRule = {
  name: "strike",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, { type: "strike", children });
      },
    },
  },
};

const linkRule: ElementRule = {
  name: "link",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const url = groups[0].contents.text.trim();
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, {
          type: "link",
          props: { url },
          children,
        });
      },
    },
  },
};

const imageRule: ElementRule = {
  name: "image",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const url = groups[0].contents.text.trim();
        const description = groups[groups.length - 1].contents.text.trim();
        return concat(parent.contents.elements, {
          type: "image",
          props: { url, description },
        });
      },
    },
  },
};

const captionRule: ElementRule = {
  name: "caption",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        } else if (scope.type === "block") {
          return concat(parent.contents.elements, children);
        } else if (scope.revision) {
          return concat(parent.contents.elements, {
            type: "__line__",
            children,
          });
        }
        return concat(parent.contents.elements, {
          type: "__caption__",
          children,
        });
      },
      block(scope) {
        return [{ type: "caption", children: trim(scope.contents.elements) }];
      },
    },
  },
};

const stepsRule: ElementRule = {
  name: "steps",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "__item__", children });
      },
      block(scope) {
        return [{ type: "steps", children: trim(scope.contents.elements) }];
      },
    },
  },
};

const pointsRule: ElementRule = {
  name: "points",
  outputs: {
    elements: {
      line(scope, parent) {
        const children = trim(scope.contents.elements);
        if (!children.length) {
          return parent.contents.elements;
        }
        return concat(parent.contents.elements, { type: "__item__", children });
      },
      block(scope) {
        return [{ type: "points", children: trim(scope.contents.elements) }];
      },
    },
  },
};

const blockquoteRule: ElementRule = {
  name: "blockquote",
  outputs: {
    elements: {
      block(scope) {
        return [
          { type: "blockquote", children: trim(scope.contents.elements) },
        ];
      },
    },
  },
};

const codeRule: ElementRule = {
  name: "code",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, { type: "code", children });
      },
    },
  },
};

const codeblockRule: ElementRule = {
  name: "codeblock",
  outputs: {
    elements: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.elements;
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].contents.text.trim();
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return concat(parent.contents.elements, {
          type: "codeblock",
          props: { language },
          children,
        });
      },
      line(scope, parent) {
        return concat(parent.contents.elements, trim(scope.contents.elements));
      },
    },
  },
};

const escapeRule: ElementRule = {
  outputs: {
    elements: {
      inline(_scope, parent) {
        return concat(parent.contents.elements, { type: (this as any).name });
      },
    },
  },
};

export const escapeRules = [
  { ...escapeRule, name: "\\" },
  { ...escapeRule, name: "{" },
  { ...escapeRule, name: "}" },
  { ...escapeRule, name: "|" },
  { ...escapeRule, name: " " },
  { ...escapeRule, name: "\n" },
];

export const rules = [
  h1Rule,
  h2Rule,
  h3Rule,
  h4Rule,
  h5Rule,
  h6Rule,
  hrRule,
  strongRule,
  emRule,
  strikeRule,
  linkRule,
  imageRule,
  captionRule,
  stepsRule,
  pointsRule,
  blockquoteRule,
  codeRule,
  codeblockRule,
  ...escapeRules,
];

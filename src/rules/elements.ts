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
    elements: Partial<
      OutputBuilder<
        (Element | string)[],
        Element | string | null | undefined | (Element | string)[]
      >
    >;
    [name: string]: Partial<OutputBuilder<any, any>>;
  };
}

export function trim(arr: (Element | string)[]): (Element | string)[] {
  if (!arr.length) {
    return arr;
  }
  let arrStart = arr[0];
  if (typeof arrStart === "string") {
    arrStart = arrStart.trimLeft();
  }
  arr = [arrStart, ...arr.slice(1)];
  let arrEnd = arr[arr.length - 1];
  if (typeof arrEnd === "string") {
    arrEnd = arrEnd.trimRight();
  }
  arr = [...arr.slice(0, -1), arrEnd];
  return arr.filter((el) => el);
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
      literal(node) {
        if (node.type !== "text") {
          return;
        }
        return node.value;
      },
      inline(node) {
        const groups = node.contents;
        if (!groups.length) {
          return;
        }
        return trim(groups[groups.length - 1].contents.elements);
      },
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        } else if (node.type === "block") {
          return children;
        }
        return { type: "__line__", children };
      },
      block(node) {
        return node.contents.elements;
      },
      // TODO: move this
      truncate: "aroundMain",
      // TODO: move this
      join(a, b) {
        if (b == null) {
          return a;
        } else if (typeof a[a.length - 1] === "string") {
          if (typeof b === "string") {
            return [...a.slice(0, -1), a[a.length - 1] + b];
          } else if (Array.isArray(b) && typeof b[0] === "string") {
            return [
              ...a.slice(0, -1),
              ((a[a.length - 1] as string) + b[0]) as string,
              ...b.slice(1),
            ];
          }
        }
        return a.concat(b);
      },
    },
  },
};

const h1Rule: ElementRule = {
  name: "h1",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h1", children };
      },
    },
  },
};

const h2Rule: ElementRule = {
  name: "h2",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h2", children };
      },
    },
  },
};

const h3Rule: ElementRule = {
  name: "h3",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h3", children };
      },
    },
  },
};

const h4Rule: ElementRule = {
  name: "h4",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h4", children };
      },
    },
  },
};

const h5Rule: ElementRule = {
  name: "h5",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h5", children };
      },
    },
  },
};

const h6Rule: ElementRule = {
  name: "h6",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "h6", children };
      },
    },
  },
};

const hrRule: ElementRule = {
  name: "hr",
  outputs: {
    elements: {
      inline() {
        return { type: "hr" };
      },
    },
  },
};

const strongRule: ElementRule = {
  name: "b",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "strong", children };
      },
    },
  },
};

const emRule: ElementRule = {
  name: "i",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "em", children };
      },
    },
  },
};

const strikeRule: ElementRule = {
  name: "strike",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "strike", children };
      },
    },
  },
};

const linkRule: ElementRule = {
  name: "link",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const url = groups[0].contents.text.trim();
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "link", props: { url }, children };
      },
    },
  },
};

const imageRule: ElementRule = {
  name: "image",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const url = groups[0].contents.text.trim();
        const description = groups[groups.length - 1].contents.text.trim();
        return { type: "image", props: { url, description } };
      },
    },
  },
};

const captionRule: ElementRule = {
  name: "caption",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        } else if (node.type === "block") {
          return children;
        }
        return { type: "__caption__", children };
      },
      block(node) {
        const children = trim(node.contents.elements);
        return { type: "caption", children };
      },
    },
  },
};

const stepsRule: ElementRule = {
  name: "steps",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "__item__", children };
      },
      block(node) {
        const children = trim(node.contents.elements);
        return { type: "steps", children };
      },
    },
  },
};

const pointsRule: ElementRule = {
  name: "points",
  outputs: {
    elements: {
      line(node) {
        const children = trim(node.contents.elements);
        if (!children.length) {
          return;
        }
        return { type: "__item__", children };
      },
      block(node) {
        const children = trim(node.contents.elements);
        return { type: "points", children };
      },
    },
  },
};

const blockquoteRule: ElementRule = {
  name: "blockquote",
  outputs: {
    elements: {
      block(node) {
        return {
          type: "blockquote",
          children: trim(node.contents.elements),
        };
      },
    },
  },
};

const codeRule: ElementRule = {
  name: "code",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "code", children };
      },
    },
  },
};

const codeblockRule: ElementRule = {
  name: "codeblock",
  outputs: {
    elements: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return;
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].contents.text.trim();
        }
        const children = trim(groups[groups.length - 1].contents.elements);
        return { type: "codeblock", props: { language }, children };
      },
      line(node) {
        return trim(node.contents.elements);
      },
    },
  },
};

const escapeRule: ElementRule = {
  outputs: {
    elements: {
      inline() {
        return { type: (this as any).name };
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

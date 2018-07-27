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
      truncate: "aroundMain",
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        return trim(groups[groups.length - 1].data.elements);
      },
      text(node) {
        if (node.newline) {
          return null;
        }
        return node.value;
      },
      line(line) {
        if (line.name != null) {
          return line.data.elements;
        }
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "__line__", children };
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

const endRule: ElementRule = {
  name: "end",
  outputs: {
    elements: {
      tag() {
        return null;
      },
    },
  },
};

const h1Rule: ElementRule = {
  name: "h1",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag(node) {
        const groups = node.children;
        if (!groups.length) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        if (!children.length) {
          return null;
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
      tag() {
        return { type: "hr" };
      },
    },
  },
};

const strongRule: ElementRule = {
  name: "b",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "strong", children };
      },
    },
  },
};

const emRule: ElementRule = {
  name: "i",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "em", children };
      },
    },
  },
};

const strikeRule: ElementRule = {
  name: "strike",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "strike", children };
      },
    },
  },
};

const linkRule: ElementRule = {
  name: "link",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const url = groups[0].rawChildren;
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "link", props: { url }, children };
      },
    },
  },
};

const imageRule: ElementRule = {
  name: "image",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const url = groups[0].rawChildren;
        const description = groups[groups.length - 1].rawChildren;
        return { type: "image", props: { url, description } };
      },
    },
  },
};

const captionRule: ElementRule = {
  name: "caption",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const caption =
          groups.length > 1
            ? [
                {
                  type: "__caption__",
                  children: trim(groups[groups.length - 1].data.elements),
                },
              ]
            : [];
        return {
          type: "caption",
          children: [...trim(groups[0].data.elements), ...caption],
        };
      },
    },
  },
};

const stepsRule: ElementRule = {
  name: "steps",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "steps", children };
      },
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "__item__", children };
      },
    },
  },
};

const pointsRule: ElementRule = {
  name: "points",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "points", children };
      },
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "__item__", children };
      },
    },
  },
};

const blockquoteRule: ElementRule = {
  name: "blockquote",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "blockquote", children };
      },
    },
  },
};

const codeRule: ElementRule = {
  name: "code",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "code", children };
      },
    },
  },
};

const codeblockRule: ElementRule = {
  name: "codeblock",
  outputs: {
    elements: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return null;
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].rawChildren;
        }
        const children = trim(groups[groups.length - 1].data.elements);
        return { type: "codeblock", props: { language }, children };
      },
      line(line) {
        return trim(line.data.elements);
      },
    },
  },
};

const escapeRule: ElementRule = {
  outputs: {
    elements: {
      tag() {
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
  endRule,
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

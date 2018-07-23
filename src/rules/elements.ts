import { OutputBuilder, PartialRule, PartialRuleMap } from "../index";

export interface Element {
  type: string;
  props?: { [name: string]: any };
  children?: Array<Element | string>;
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
        Array<Element | string>,
        Element | string | null | undefined | Array<Element | string>
      >
    >;
    [name: string]: Partial<OutputBuilder<any, any>>;
  };
}

export function trim(arr: Array<Element | string>): Array<Element | string> {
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
  elements: Array<Element | string>,
  fn: (walkedElements: Array<AbstractElement<T> | string>) => T,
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
  outputs: {
    elements: {
      tag() {
        return null;
      },
    },
  },
};

const h1Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h1", children };
      },
    },
  },
};

const h2Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h2", children };
      },
    },
  },
};

const h3Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h3", children };
      },
    },
  },
};

const h4Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h4", children };
      },
    },
  },
};

const h5Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h5", children };
      },
    },
  },
};

const h6Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.data.elements);
        if (!children.length) {
          return null;
        }
        return { type: "h6", children };
      },
    },
  },
};

const hrRule: ElementRule = {
  outputs: {
    elements: {
      tag() {
        return { type: "hr" };
      },
    },
  },
};

const strongRule: ElementRule = {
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
      tag(node) {
        return { type: node.name };
      },
    },
  },
};

export const escapeRules: PartialRuleMap = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": escapeRule,
  "\n": escapeRule,
};

export const rules: PartialRuleMap = {
  end: endRule,
  h1: h1Rule,
  h2: h2Rule,
  h3: h3Rule,
  h4: h4Rule,
  h5: h5Rule,
  h6: h6Rule,
  hr: hrRule,
  b: strongRule,
  i: emRule,
  strike: strikeRule,
  link: linkRule,
  image: imageRule,
  caption: captionRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule,
  ...escapeRules,
};

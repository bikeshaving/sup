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
      tag(token) {
        const { groups } = token;
        if (!groups.length) {
          return null;
        }
        return trim(groups[groups.length - 1].outputs.elements);
      },
      text(token) {
        if (token.newline) {
          return null;
        }
        return token.text;
      },
      line(line) {
        if (line.name != null) {
          return line.outputs.elements;
        }
        const children = trim(line.outputs.elements);
        if (!children.length) {
          return null;
        }
        return { type: "__line__", props: {}, children };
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
      tag(token) {
        return null;
      },
    },
  },
};

const h1Rule: ElementRule = {
  outputs: {
    elements: {
      line(line) {
        const children = trim(line.outputs.elements);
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
        const children = trim(line.outputs.elements);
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
        const children = trim(line.outputs.elements);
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
        const children = trim(line.outputs.elements);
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
        const children = trim(line.outputs.elements);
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
        const children = trim(line.outputs.elements);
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
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "strong", children };
      },
    },
  },
};

const emRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "em", children };
      },
    },
  },
};

const strikeRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "strike", children };
      },
    },
  },
};

const linkRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const href = groups[0].rawContents;
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "link", props: { href }, children };
      },
    },
  },
};

const imageRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const src = groups[0].rawContents;
        const alt = groups[groups.length - 1].rawContents;
        return { type: "image", props: { src, alt } };
      },
    },
  },
};

const captionRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const caption =
          groups.length > 1
            ? [
                {
                  type: "__caption__",
                  children: trim(groups[groups.length - 1].outputs.elements),
                },
              ]
            : [];
        return {
          type: "caption",
          children: [...trim(groups[0].outputs.elements), ...caption],
        };
      },
    },
  },
};

const stepsRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "steps", children };
      },
      line(line) {
        const children = trim(line.outputs.elements);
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
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "points", children };
      },
      line(line) {
        const children = trim(line.outputs.elements);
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
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "blockquote", children };
      },
    },
  },
};

const codeRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "code", children };
      },
    },
  },
};

const codeblockRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return null;
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].rawContents;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return { type: "codeblock", props: { language }, children };
      },
      line(line) {
        return trim(line.outputs.elements);
      },
    },
  },
};

const escapeRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        return { type: token.name };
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

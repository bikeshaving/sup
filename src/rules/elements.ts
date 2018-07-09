import { OutputBuilder, PartialRule, PartialRuleMap } from "../index";

export interface Element {
  type: string;
  props?: { [name: string]: any };
  children?: Array<Element | string>;
}

export interface ElementRule extends PartialRule {
  outputs?: {
    elements: Partial<
      OutputBuilder<Array<Element | string>, Array<Element | string>>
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

export const initial = { elements: [] };

export const defaultRule: ElementRule = {
  outputs: {
    elements: {
      truncate: "aroundMain",
      tag(token): Array<Element | string> {
        const { groups } = token;
        if (!groups.length) {
          return [];
        }
        return trim(groups[groups.length - 1].outputs.elements);
      },
      text(token) {
        if (token.newline) {
          return [];
        }
        return [token.text];
      },
      block(block) {
        if (block.name != null) {
          return block.outputs.elements;
        }
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "__line__", props: {}, children }];
      },
      join(a, b) {
        return a.concat(b);
      },
    },
  },
};

const endRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        return [];
      },
    },
  },
};

const h1Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h1", children }];
      },
    },
  },
};

const h2Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h2", children }];
      },
    },
  },
};

const h3Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h3", children }];
      },
    },
  },
};

const h4Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h4", children }];
      },
    },
  },
};

const h5Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h5", children }];
      },
    },
  },
};

const h6Rule: ElementRule = {
  outputs: {
    elements: {
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "h6", children }];
      },
    },
  },
};

const hrRule: ElementRule = {
  outputs: {
    elements: {
      tag() {
        return [{ type: "hr" }];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "strong", children }];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "em", children }];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "strike", children }];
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
          return [];
        }
        const href = groups[0].rawContents;
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "link", props: { href }, children }];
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
          return [];
        }
        const src = groups[0].rawContents;
        const alt = groups[groups.length - 1].rawContents;
        return [
          {
            type: "image",
            props: { src, alt },
          },
        ];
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
          return [];
        }
        const caption =
          groups.length > 1
            ? [
                {
                  type: "caption",
                  children: trim(groups[groups.length - 1].outputs.elements),
                },
              ]
            : [];
        return [
          {
            type: "figure",
            children: [...trim(groups[0].outputs.elements), ...caption],
          },
        ];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [
          {
            type: "steps",
            children,
          },
        ];
      },
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [
          {
            type: "item",
            children,
          },
        ];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "points", children }];
      },
      block(block) {
        const children = trim(block.outputs.elements);
        if (!children.length) {
          return [];
        }
        return [{ type: "item", children }];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "blockquote", children }];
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
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [{ type: "code", children }];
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
          return [];
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].rawContents;
        }
        const children = trim(groups[groups.length - 1].outputs.elements);
        return [
          {
            type: "codeblock",
            props: { language },
            children,
          },
        ];
      },
      block(block) {
        return trim(block.outputs.elements);
      },
    },
  },
};

const escapeRule: ElementRule = {
  outputs: {
    elements: {
      tag(token) {
        return [{ type: token.name }];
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

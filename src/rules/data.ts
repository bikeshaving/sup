import { OutputBuilder, PartialRule, PartialRuleMap } from "../index";

export interface DataObject {
  type: string;
  props?: { [name: string]: any };
  children?: DataElement[];
}

export type DataElement = DataObject | string;

export interface DataRule extends PartialRule {
  outputs?: {
    data: Partial<OutputBuilder<DataElement[], DataElement[]>>;
    [name: string]: Partial<OutputBuilder<any, any>>;
  };
}

export function trim(arr: DataElement[]): DataElement[] {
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

export const initial = { data: [] };

export const defaultRule: DataRule = {
  outputs: {
    data: {
      truncate: "aroundMain",
      tag(token): DataElement[] {
        const { groups } = token;
        if (!groups.length) {
          return [];
        }
        return trim(groups[groups.length - 1].outputs.data);
      },
      text(token) {
        if (token.newline) {
          return [];
        }
        return [token.text];
      },
      block(block) {
        if (block.name != null) {
          return block.outputs.data;
        }
        const data = trim(block.outputs.data);
        if (data.length) {
          return [
            {
              type: "__line__",
              props: {},
              children: data,
            },
          ];
        }
        return [];
      },
      join(a, b) {
        return a.concat(b);
      },
    },
  },
};

const endRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        return [];
      },
    },
  },
};

const h1Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h1", children: trim(block.outputs.data) }];
      },
    },
  },
};

const h2Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h2", children: trim(block.outputs.data) }];
      },
    },
  },
};

const h3Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h3", children: trim(block.outputs.data) }];
      },
    },
  },
};

const h4Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h4", children: trim(block.outputs.data) }];
      },
    },
  },
};

const h5Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h5", children: trim(block.outputs.data) }];
      },
    },
  },
};

const h6Rule: DataRule = {
  outputs: {
    data: {
      block(block) {
        return [{ type: "h6", children: trim(block.outputs.data) }];
      },
    },
  },
};

const hrRule: DataRule = {
  outputs: {
    data: {
      tag() {
        return [{ type: "hr" }];
      },
    },
  },
};

const strongRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "strong", children }];
      },
    },
  },
};

const emRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "em", children }];
      },
    },
  },
};

const strikeRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "strike", children }];
      },
    },
  },
};

const linkRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const href = groups[0].rawContents;
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "link", props: { href }, children }];
      },
    },
  },
};

const imageRule: DataRule = {
  outputs: {
    data: {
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

const captionRule: DataRule = {
  outputs: {
    data: {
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
                  children: trim(groups[groups.length - 1].outputs.data),
                },
              ]
            : [];
        return [
          {
            type: "figure",
            children: [...trim(groups[0].outputs.data), ...caption],
          },
        ];
      },
    },
  },
};

const stepsRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [
          {
            type: "steps",
            children,
          },
        ];
      },
      block(block) {
        const children = trim(block.outputs.data);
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

const pointsRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [
          {
            type: "points",
            children,
          },
        ];
      },
      block(block) {
        const children = trim(block.outputs.data);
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

const blockquoteRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "blockquote", children }];
      },
    },
  },
};

const codeRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [{ type: "code", children }];
      },
    },
  },
};

const codeblockRule: DataRule = {
  outputs: {
    data: {
      tag(token) {
        const { groups } = token;
        if (groups.length === 0) {
          return [];
        }
        let language;
        if (groups.length > 1) {
          language = groups[0].rawContents;
        }
        const children = trim(groups[groups.length - 1].outputs.data);
        return [
          {
            type: "codeblock",
            props: { language },
            children,
          },
        ];
      },
      block(block) {
        return trim(block.outputs.data);
      },
    },
  },
};

const escapeRule: DataRule = {
  outputs: {
    data: {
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

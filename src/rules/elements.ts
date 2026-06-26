import { OutputBuilder, PartialRule } from "../index";
import { defineOutput, defineRule, RuleSpec } from "./define";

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

// The `elements` output folds arrays (smart-merging adjacent strings) and trims
// element runs, rather than concatenating strings.
defineOutput("elements", { empty: [], combine: concat, trim });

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
        if (scope.name === "document") {
          return children;
        } else if (!children.length) {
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

const heading = (n: number): RuleSpec => ({
  name: `h${n}`,
  outputs: {
    elements: {
      line: (g) =>
        g.body.elements.length
          ? { type: `h${n}`, children: g.body.elements }
          : [],
    },
  },
});

const inlineWrap = (name: string, type: string): RuleSpec => ({
  name,
  outputs: {
    elements: {
      inline: (g) =>
        g.length === 0 ? [] : { type, children: g.body.elements },
    },
  },
});

const escapeChar = (name: string): PartialRule => ({
  name,
  outputs: {
    elements: {
      inline(_scope, parent) {
        return concat(parent.contents.elements, {
          type: (this as { name?: string }).name as string,
        });
      },
    },
  },
});

const escapeRules: PartialRule[] = [
  escapeChar("\\"),
  escapeChar("{"),
  escapeChar("}"),
  escapeChar("|"),
  escapeChar(" "),
  escapeChar("\n"),
];

const renderRules: RuleSpec[] = [
  ...[1, 2, 3, 4, 5, 6].map(heading),
  { name: "hr", outputs: { elements: { inline: () => ({ type: "hr" }) } } },
  inlineWrap("b", "strong"),
  inlineWrap("i", "em"),
  inlineWrap("strike", "strike"),
  {
    name: "link",
    outputs: {
      elements: {
        inline: (g) =>
          g.length === 0
            ? []
            : {
                type: "link",
                props: { url: g[0].text },
                children: g.body.elements,
              },
      },
    },
  },
  {
    name: "image",
    outputs: {
      elements: {
        inline: (g) =>
          g.length === 0
            ? []
            : {
                type: "image",
                props: { url: g[0].text, description: g.body.text },
              },
      },
    },
  },
  {
    name: "caption",
    outputs: {
      elements: {
        line: (g, scope) => {
          const children = g.body.elements;
          if (!children.length) {
            return [];
          } else if (scope.type === "block") {
            return children;
          } else if ((scope as { revised?: boolean }).revised) {
            return { type: "__line__", children };
          }
          return { type: "__caption__", children };
        },
        block: (g) => [{ type: "caption", children: g.body.elements }],
      },
    },
  },
  {
    name: "steps",
    outputs: {
      elements: {
        line: (g) =>
          g.body.elements.length
            ? { type: "__item__", children: g.body.elements }
            : [],
        block: (g) => [{ type: "steps", children: g.body.elements }],
      },
    },
  },
  {
    name: "points",
    outputs: {
      elements: {
        line: (g) =>
          g.body.elements.length
            ? { type: "__item__", children: g.body.elements }
            : [],
        block: (g) => [{ type: "points", children: g.body.elements }],
      },
    },
  },
  {
    name: "blockquote",
    outputs: {
      elements: {
        block: (g) => [{ type: "blockquote", children: g.body.elements }],
      },
    },
  },
  inlineWrap("code", "code"),
  {
    name: "codeblock",
    outputs: {
      elements: {
        inline: (g) =>
          g.length === 0
            ? []
            : {
                type: "codeblock",
                props: { language: g.length > 1 ? g[0].text : undefined },
                children: g.body.elements,
              },
        line: (g) => g.body.elements,
      },
    },
  },
  {
    name: "section",
    outputs: {
      elements: {
        block: (g) => [
          {
            type: "section",
            children: [{ type: "h1", children: g.head.elements }].concat(
              g.body.elements,
            ),
          },
        ],
      },
    },
  },
  {
    name: "subsection",
    outputs: {
      elements: {
        block: (g) => [
          {
            type: "section",
            children: [{ type: "h2", children: g.head.elements }].concat(
              g.body.elements,
            ),
          },
        ],
      },
    },
  },
];

export const rules: PartialRule[] = [
  ...renderRules.map(defineRule),
  ...escapeRules,
];

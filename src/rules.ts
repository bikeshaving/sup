import {
  Groups,
  InlineScope,
  OutputBuilder,
  PartialRule,
  Position,
  RuleExtension,
  RuleSpec,
  Scope,
  defineOutput,
  defineRule,
} from "./index";

// ======================================================================
// BASE
// ======================================================================

// A section's text is its heading followed by its body.
const sectionText = (g: Groups): string => {
  const inner = [g.head.text, g.body.text].filter(Boolean).join("\n");
  return inner ? inner + "\n" : "";
};

// \begin opens a paired block, closed by \end, and renders through the rule its
// line names (first group, else the line tail). It does only lifetime + delegation.
const beginRule = defineRule({
  name: "begin",
  delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
  delimiting: { opens: { close: "end" } },
});

// \end carries nothing — it is recognized by matching an open block's `close`.
const endRule: PartialRule = {
  name: "end",
};

const documentRule: PartialRule = {
  name: "document",
  endOutput: true,
};

const captionRule: PartialRule = {
  name: "caption",
  reviseLine: true,
};

// \- is self-delimiting: a new \- closes the current item; the enclosing \end
// closes it via the framework's descendant-unwind (no hard-coded closer name).
const multilineItemRule = defineRule({
  name: "-",
  delimiting: { self: { rank: 0 } },
});

// ol/ul are content blockRules delegated to by \begin; they carry their item
// child rule but never collect themselves.
const olRule: PartialRule = {
  name: "ol",
  childRules: [multilineItemRule],
};

const ulRule: PartialRule = {
  name: "ul",
  childRules: [multilineItemRule],
};

// \section is self-delimiting: it runs until the next \section (or a shallower
// \subsection's ancestor), or EOF, with no \end. heading:true gates its opener
// line as the heading (g.head); the collected lines are the body (g.body). Its
// html/elements rendering lives in those rule files (merged by name), so the
// channels exist; only delimiting and text (always present) belong here.
const sectionRule = defineRule({
  name: "section",
  delimiting: { self: { rank: 1, heading: true } },
  outputs: { text: { block: sectionText } },
});

// \subsection shares the "section" family at rank 2, so opening one nests inside
// an open \section but is closed by the next \section or \subsection.
const subsectionRule = defineRule({
  name: "subsection",
  delimiting: { self: { rank: 2, family: "section", heading: true } },
  outputs: { text: { block: sectionText } },
});

const blockRules = [
  beginRule,
  endRule,
  documentRule,
  captionRule,
  olRule,
  ulRule,
  sectionRule,
  subsectionRule,
];

// ======================================================================
// ERRORS
// ======================================================================

export interface InterpreterError {
  message: string;
  position: Position;
}

const errorsInitial: { errors: InterpreterError[] } = { errors: [] };

const errorsDefaultRule: PartialRule = {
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

const errorsRules = [1, 2, 3, 4, 5, 6].map(headingRule);

// ======================================================================
// HTML
// ======================================================================

const htmlInitial = { html: "" };

const htmlDefaultRule: PartialRule = {
  outputs: {
    html: {
      literal(node, parent) {
        // Text and stray specials (error nodes) render literally.
        if (node.type !== "text" && node.type !== "error") {
          return parent.contents.html;
        }
        // TODO: better/faster escaping
        const html = node.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
        return parent.contents.html + html;
      },
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return parent.contents.html + children;
      },
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (scope.name === "document") {
          return children;
        } else if (!children) {
          return parent.contents.html;
        } else if (scope.type === "block") {
          return parent.contents.html + children;
        }
        return parent.contents.html + `<p>${children}</p>`;
      },
      block(scope) {
        return scope.contents.html;
      },
    },
  },
};

// `\h1 text` → `<h1>text</h1>`; a line rule replaces the line's default `<p>`.
const htmlLineWrap = (name: string, tag: string): RuleSpec => ({
  name,
  outputs: {
    html: {
      line: (g) => (g.body.html ? `<${tag}>${g.body.html}</${tag}>` : ""),
    },
  },
});

// `\b{x}` → `<strong>x</strong>`; an inline rule wraps its last group, and with
// no group contributes nothing.
const htmlInlineWrap = (name: string, tag: string): RuleSpec => ({
  name,
  outputs: {
    html: {
      inline: (g) => (g.length === 0 ? "" : `<${tag}>${g.body.html}</${tag}>`),
    },
  },
});

const htmlRenderRules: RuleSpec[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => htmlLineWrap(`h${n}`, `h${n}`)),
  { name: "hr", outputs: { html: { inline: () => "<hr>" } } },
  htmlInlineWrap("b", "strong"),
  htmlInlineWrap("i", "em"),
  htmlInlineWrap("strike", "strike"),
  {
    name: "link",
    outputs: {
      html: {
        inline: (g) =>
          g.length === 0
            ? ""
            : `<a${g[0].html ? ` href="${g[0].html}"` : ""}>${g.body.html}</a>`,
      },
    },
  },
  {
    name: "image",
    outputs: {
      html: {
        inline: (g) =>
          g.length === 0
            ? ""
            : `<img${g[0].html ? ` src="${g[0].html}"` : ""}${
                g[1] ? ` alt="${g[1].html}"` : ""
              }>`,
      },
    },
  },
  {
    name: "caption",
    outputs: {
      html: {
        line: (g, scope) => {
          const children = g.body.html;
          if (!children) {
            return "";
          } else if (scope.type === "block") {
            return children;
          } else if ((scope as { revised?: boolean }).revised) {
            return `<p>${children}</p>`;
          }
          return `<figcaption>${children}</figcaption>`;
        },
        block: (g) => (g.body.html ? `<figure>${g.body.html}</figure>` : ""),
      },
    },
  },
  {
    name: "ol",
    outputs: {
      html: {
        line: (g) => (g.body.html ? `<li>${g.body.html}</li>` : ""),
        block: (g) => (g.body.html ? `<ol>${g.body.html}</ol>` : ""),
      },
    },
  },
  {
    name: "ul",
    outputs: {
      html: {
        line: (g) => (g.body.html ? `<li>${g.body.html}</li>` : ""),
        block: (g) => (g.body.html ? `<ul>${g.body.html}</ul>` : ""),
      },
    },
  },
  {
    name: "blockquote",
    outputs: {
      html: {
        block: (g) =>
          g.body.html ? `<blockquote>${g.body.html}</blockquote>` : "",
      },
    },
  },
  {
    name: "code",
    outputs: {
      html: {
        literal: (node) =>
          node.type !== "text"
            ? ""
            : node.value
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;"),
        inline: (g) => (g.length === 0 ? "" : `<code>${g.body.html}</code>`),
      },
    },
  },
  {
    name: "codeblock",
    outputs: {
      html: {
        literal: (node) =>
          node.type !== "text"
            ? ""
            : node.value
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;"),
        inline: (g) => {
          if (g.length === 0) {
            return "";
          }
          const language = g.length > 1 ? g[0].html : "";
          const className = language ? `language-${language}` : "";
          return `<pre><code class="${className}">${g.body.html}</code></pre>`;
        },
        line: (g) => g.body.html,
      },
    },
  },
  {
    name: "section",
    outputs: {
      html: {
        block: (g) =>
          `<section><h1>${g.head.html}</h1>${g.body.html}</section>`,
      },
    },
  },
  {
    name: "subsection",
    outputs: {
      html: {
        block: (g) =>
          `<section><h2>${g.head.html}</h2>${g.body.html}</section>`,
      },
    },
  },
];

const htmlRules: PartialRule[] = htmlRenderRules.map(defineRule);

// ======================================================================
// ELEMENTS
// ======================================================================

export interface Element {
  type: string;
  props?: { [name: string]: any };
  children?: (Element | string)[];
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
    start = start.trimStart();
  }
  els = [start, ...els.slice(1)];
  let end = els[els.length - 1];
  if (typeof end === "string") {
    end = end.trimEnd();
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

const elementsInitial = { elements: [] };

// The `elements` output folds arrays (smart-merging adjacent strings) and trims
// element runs, rather than concatenating strings.
defineOutput("elements", { empty: [], combine: concat, trim });

const elementsDefaultRule: ElementRule = {
  outputs: {
    elements: {
      literal(node, parent) {
        // Text and stray specials (error nodes) render literally.
        if (node.type !== "text" && node.type !== "error") {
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

const elementsHeading = (n: number): RuleSpec => ({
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

const elementsInlineWrap = (name: string, type: string): RuleSpec => ({
  name,
  outputs: {
    elements: {
      inline: (g) =>
        g.length === 0 ? [] : { type, children: g.body.elements },
    },
  },
});

const elementsRenderRules: RuleSpec[] = [
  ...[1, 2, 3, 4, 5, 6].map(elementsHeading),
  { name: "hr", outputs: { elements: { inline: () => ({ type: "hr" }) } } },
  elementsInlineWrap("b", "strong"),
  elementsInlineWrap("i", "em"),
  elementsInlineWrap("strike", "strike"),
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
    name: "ol",
    outputs: {
      elements: {
        line: (g) =>
          g.body.elements.length
            ? { type: "__item__", children: g.body.elements }
            : [],
        block: (g) => [{ type: "ol", children: g.body.elements }],
      },
    },
  },
  {
    name: "ul",
    outputs: {
      elements: {
        line: (g) =>
          g.body.elements.length
            ? { type: "__item__", children: g.body.elements }
            : [],
        block: (g) => [{ type: "ul", children: g.body.elements }],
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
  elementsInlineWrap("code", "code"),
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

const elementsRules: PartialRule[] = elementsRenderRules.map(defineRule);

// ======================================================================
// METADATA
// ======================================================================

const metadataInitial = { metadata: {} };

// Recursively strip the internal `__type__` markers and trim strings, turning
// the interpreter's collected shape into the final metadata value. An `array`
// marker whose pairs carry keys is regrouped into records; otherwise its pairs
// collapse to their values.
export function prepareMetadata(value: any): any {
  if (value == null) {
    return value;
  } else if (typeof value === "string") {
    return value.trim();
  } else if (value.__type__ === "array") {
    let list: any[] = [];
    if (value[0] && value[0][1]) {
      let current: Record<string, any> = {};
      for (const [value1, key] of value) {
        if (key == null) {
          continue;
        }
        if (key in current) {
          list.push(current);
          current = { [key]: value1 };
        } else {
          current = { ...current, [key]: value1 };
        }
      }
      list.push(current);
    } else {
      list = value.map((pair: any) => pair[0]);
    }
    return prepareMetadata(list);
  } else if (value.__type__) {
    const { __type__, ...rest } = value;
    return prepareMetadata(rest);
  } else if (Array.isArray(value)) {
    return value.map(prepareMetadata);
  } else if (typeof value === "object") {
    const result: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      result[key] = prepareMetadata(value[key]);
    }
    return result;
  }
  return value;
}

// The metadata output is built generically from each rule's shape rather than
// per-tag reducers, so a translated set of base rules (a name table) produces the
// same metadata. A rule's `dataType` ("object" | "array") plus its `childRules`
// describe how its collected lines fold into a value; a rule without either is a
// scalar whose value is its trimmed text.
//
// Accumulation works in two moves, mirroring every other output:
//   - `line` folds a child into its container as a `[value, name]` pair, where
//     `value` is the child's already-built metadata (for a nested container) or
//     its trimmed text (for a scalar leaf).
//   - `block` reshapes a container's collected pairs by `dataType`: an `object`
//     folds them into `{name: value}`, an `array` keeps them as pairs (grouped
//     into records later by `prepareMetadata` when the pairs carry keys), and a
//     scalar collapses to its text. The root reshapes to an object and runs
//     `prepareMetadata` to strip the internal `__type__` markers.
//
// Content after `\begin document` never reaches the root: `document`'s
// `endOutput` ends the root output before its block folds in (see base.ts), and
// the `document` key is dropped defensively when the root is assembled.

function isEmptyMetadata(value: any): boolean {
  return (
    value == null ||
    (typeof value === "object" &&
      !Array.isArray(value) &&
      !value.__type__ &&
      Object.keys(value).length === 0)
  );
}

function pairs(value: any): [any, string | undefined][] {
  return Array.isArray(value) ? value : [];
}

const metadataDefaultRule: PartialRule = {
  outputs: {
    metadata: {
      line(scope, parent) {
        const value = isEmptyMetadata(scope.contents.metadata)
          ? scope.contents.text.trim()
          : scope.contents.metadata;
        return pairs(parent.contents.metadata).concat([[value, scope.name]]);
      },
      block(scope) {
        const collected = pairs(scope.contents.metadata);
        // The interpreter also calls `block` with the RootScope at end of input.
        if (scope.type === "root") {
          const data: { [name: string]: any } = {};
          for (const [value, key] of collected) {
            if (key == null || key === "document") {
              continue;
            }
            data[key] = value;
          }
          return prepareMetadata(data);
        }
        const dataType = (this as any).dataType;
        if (dataType === "array") {
          return Object.assign(collected.slice(), { __type__: "array" });
        } else if (dataType === "object") {
          const data: { [name: string]: any } = { __type__: "object" };
          for (const [value, key] of collected) {
            if (key == null) {
              continue;
            }
            data[key] = value;
          }
          return data;
        }
        return scope.contents.text.trim();
      },
    },
  },
};

const metadataRules: PartialRule[] = [];

// ======================================================================
// MARKDOWN
// ======================================================================
//
// An opt-in output: `new Interpreter([...base, md])` adds `result.md`, the
// document as Markdown. It exists for places that render Markdown and nothing
// else, such as a README on GitHub or npm. It is not part of `base`.

const mdInitial = { md: "" };

// Characters that would start Markdown inline markup if left bare.
const mdEscape = (text: string): string =>
  text.replace(/[\\`*_[\]<]/g, (character) => "\\" + character);

// A line that would be read as a heading, quote, list item or rule gets its
// first character escaped so it stays a paragraph.
const mdEscapeLineStart = (line: string): string =>
  line
    .replace(/^(\d+)([.)])(?=\s|$)/, "$1\\$2")
    .replace(/^([#>+-]|={3,}$)/, "\\$1");

// A code span or fence must be longer than any run of backticks it contains.
const mdFence = (text: string, minimum: number): string => {
  const longest = Math.max(
    0,
    ...(text.match(/`+/g) || []).map((r) => r.length),
  );
  return "`".repeat(Math.max(minimum, longest + 1));
};

// Indent every line after the first, so a list item or quote can hold several.
const mdIndent = (text: string, indent: string): string =>
  text.replace(/\n(?=[^\n])/g, "\n" + indent);

const mdDestination = (url: string): string =>
  /[\s()<>]/.test(url) ? `<${url.replace(/[<>]/g, "")}>` : url;

const mdDefaultRule: PartialRule = {
  outputs: {
    md: {
      literal(node, parent) {
        if (node.type !== "text" && node.type !== "error") {
          return parent.contents.md;
        }
        return parent.contents.md + mdEscape(node.value);
      },
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.md;
        }
        return (
          parent.contents.md + groups[groups.length - 1].contents.md.trim()
        );
      },
      line(scope, parent) {
        const children = scope.contents.md.trim();
        if (scope.name === "document") {
          return children && children + "\n";
        } else if (!children) {
          return parent.contents.md;
        } else if (scope.type === "block") {
          return parent.contents.md + children + "\n\n";
        }
        return parent.contents.md + mdEscapeLineStart(children) + "\n\n";
      },
      block(scope) {
        return scope.contents.md;
      },
    },
  },
};

const mdInlineWrap = (name: string, mark: string): RuleSpec => ({
  name,
  outputs: {
    md: {
      inline: (g) =>
        g.length === 0 || !g.body.md ? "" : mark + g.body.md + mark,
    },
  },
});

const mdHeading = (name: string, level: number): RuleSpec => ({
  name,
  outputs: {
    md: {
      line: (g) => (g.body.md ? `${"#".repeat(level)} ${g.body.md}\n\n` : ""),
    },
  },
});

// Verbatim text is written as it is: no Markdown escaping inside code.
const mdVerbatim = (node: { type: string; value?: string }): string =>
  node.type === "text" ? node.value! : "";

const mdList = (name: string, marker: string): RuleSpec => ({
  name,
  outputs: {
    md: {
      line: (g) =>
        g.body.md
          ? marker + mdIndent(g.body.md, " ".repeat(marker.length)) + "\n"
          : "",
      block: (g) => (g.body.md ? g.body.md + "\n\n" : ""),
    },
  },
});

const mdSection = (name: string, level: number): RuleSpec => ({
  name,
  outputs: {
    md: {
      block: (g) =>
        `${"#".repeat(level)} ${g.head.md}\n\n` +
        (g.body.md ? g.body.md + "\n\n" : ""),
    },
  },
});

const mdRenderRules: RuleSpec[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => mdHeading(`h${n}`, n)),
  { name: "hr", outputs: { md: { inline: () => "---" } } },
  mdInlineWrap("b", "**"),
  mdInlineWrap("i", "*"),
  mdInlineWrap("strike", "~~"),
  {
    name: "link",
    outputs: {
      md: {
        inline: (g) =>
          g.length === 0 ? "" : `[${g.body.md}](${mdDestination(g[0].text)})`,
      },
    },
  },
  {
    name: "image",
    outputs: {
      md: {
        inline: (g) =>
          g.length === 0
            ? ""
            : `![${g[1] ? g[1].md : ""}](${mdDestination(g[0].text)})`,
      },
    },
  },
  {
    // Markdown has no figure; a caption is an emphasized paragraph under
    // whatever it captions.
    name: "caption",
    outputs: {
      md: {
        line: (g, scope) => {
          const children = g.body.md;
          if (!children) {
            return "";
          } else if (scope.type === "block") {
            return children + "\n\n";
          } else if ((scope as { revised?: boolean }).revised) {
            return mdEscapeLineStart(children) + "\n\n";
          }
          return `*${children}*\n\n`;
        },
      },
    },
  },
  mdList("ol", "1. "),
  mdList("ul", "- "),
  {
    name: "blockquote",
    outputs: {
      md: {
        block: (g) =>
          g.body.md
            ? g.body.md
                .split("\n")
                .map((line: string) => (line ? "> " + line : ">"))
                .join("\n") + "\n\n"
            : "",
      },
    },
  },
  {
    name: "code",
    outputs: {
      md: {
        literal: mdVerbatim,
        inline: (g) => {
          if (g.length === 0) {
            return "";
          }
          const text: string = g.body.md;
          const fence = mdFence(text, 1);
          const pad = /^`|`$/.test(text) ? " " : "";
          return fence + pad + text + pad + fence;
        },
      },
    },
  },
  {
    name: "codeblock",
    outputs: {
      md: {
        literal: mdVerbatim,
        inline: (g) => {
          if (g.length === 0) {
            return "";
          }
          const language = g.length > 1 ? g[0].text : "";
          const text: string = g.body.md;
          const fence = mdFence(text, 3);
          return `${fence}${language}\n${text}\n${fence}`;
        },
        line: (g) => (g.body.md ? g.body.md + "\n\n" : ""),
      },
    },
  },
  mdSection("section", 1),
  mdSection("subsection", 2),
];

const mdRules: PartialRule[] = mdRenderRules.map(defineRule);

// ======================================================================
// BUNDLES
// ======================================================================

export const block: RuleExtension = { rules: blockRules };
export const errors: RuleExtension = {
  initial: errorsInitial,
  defaultRule: errorsDefaultRule,
  rules: errorsRules,
};
export const html: RuleExtension = {
  initial: htmlInitial,
  defaultRule: htmlDefaultRule,
  rules: htmlRules,
};
export const elements: RuleExtension = {
  initial: elementsInitial,
  defaultRule: elementsDefaultRule,
  rules: elementsRules,
};
export const metadata: RuleExtension = {
  initial: metadataInitial,
  defaultRule: metadataDefaultRule,
  rules: metadataRules,
};

// Opt-in: add after the base rules for a Markdown rendering in `result.md`.
export const md: RuleExtension = {
  initial: mdInitial,
  defaultRule: mdDefaultRule,
  rules: mdRules,
};

// The base rules, in registration order: a starting set, not a required one.
export const base: RuleExtension[] = [block, errors, html, elements, metadata];

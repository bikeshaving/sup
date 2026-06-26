import { PartialRule } from "../index";
import { defineRule, RuleSpec } from "./define";

export const initial = { html: "" };

export const defaultRule: PartialRule = {
  outputs: {
    html: {
      literal(node, parent) {
        if (node.type !== "text") {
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
const lineWrap = (name: string, tag: string): RuleSpec => ({
  name,
  outputs: {
    html: { line: (g) => (g.body.html ? `<${tag}>${g.body.html}</${tag}>` : "") },
  },
});

// `\b{x}` → `<strong>x</strong>`; an inline rule wraps its last group, and with
// no group contributes nothing.
const inlineWrap = (name: string, tag: string): RuleSpec => ({
  name,
  outputs: {
    html: {
      inline: (g) =>
        g.length === 0 ? "" : `<${tag}>${g.body.html}</${tag}>`,
    },
  },
});

const escapeChar = (name: string): PartialRule => ({
  name,
  outputs: {
    html: {
      inline(_scope, parent) {
        return parent.contents.html + (this as { name?: string }).name;
      },
    },
  },
});

const escapeRules: PartialRule[] = [
  escapeChar("\\"),
  escapeChar("{"),
  escapeChar("}"),
  escapeChar("|"),
];

const renderRules: RuleSpec[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => lineWrap(`h${n}`, `h${n}`)),
  { name: "hr", outputs: { html: { inline: () => "<hr>" } } },
  inlineWrap("b", "strong"),
  inlineWrap("i", "em"),
  inlineWrap("strike", "strike"),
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
    name: "steps",
    outputs: {
      html: {
        line: (g) => (g.body.html ? `<li>${g.body.html}</li>` : ""),
        block: (g) => (g.body.html ? `<ol>${g.body.html}</ol>` : ""),
      },
    },
  },
  {
    name: "points",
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
  { name: "\n", outputs: { html: { inline: () => "<br>" } } },
];

export const rules: PartialRule[] = [
  ...renderRules.map(defineRule),
  ...escapeRules,
];

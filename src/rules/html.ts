import { PartialRule } from "../index";

export const initial = { html: "" };

export const defaultRule: PartialRule = {
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        return groups[groups.length - 1].contents.html.trim();
      },
      literal(node) {
        if (node.type !== "text") {
          return "";
        }
        return node.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      },
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        } else if (node.type === "block") {
          return children;
        }
        return `<p>${children}</p>`;
      },
      block(node) {
        return node.contents.html;
      },
      // TODO: move this
      truncate: "aroundMain",
      // TODO: move this
      join(a, b) {
        return a + b;
      },
    },
  },
};

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h1>${children}</h1>`;
      },
    },
  },
};

const h2Rule: PartialRule = {
  name: "h2",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h2>${children}</h2>`;
      },
    },
  },
};

const h3Rule: PartialRule = {
  name: "h3",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h3>${children}</h3>`;
      },
    },
  },
};

const h4Rule: PartialRule = {
  name: "h4",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h4>${children}</h4>`;
      },
    },
  },
};

const h5Rule: PartialRule = {
  name: "h5",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h5>${children}</h5>`;
      },
    },
  },
};

const h6Rule: PartialRule = {
  name: "h6",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<h6>${children}</h6>`;
      },
    },
  },
};

const hrRule: PartialRule = {
  name: "hr",
  outputs: {
    html: {
      inline() {
        return "<hr>";
      },
    },
  },
};

const strongRule: PartialRule = {
  name: "b",
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return `<strong>${children}</strong>`;
      },
    },
  },
};

const emRule: PartialRule = {
  name: "i",
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return `<em>${children}</em>`;
      },
    },
  },
};

const strikeRule: PartialRule = {
  name: "strike",
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return `<strike>${children}</strike>`;
      },
    },
  },
};

const linkRule: PartialRule = {
  name: "link",
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const href = groups[0].contents.html.trim();
        const children = groups[groups.length - 1].contents.html.trim();
        return `<a${href ? ` href="${href}"` : ""}>${children}</a>`;
      },
    },
  },
};

const imageRule: PartialRule = {
  name: "image",
  outputs: {
    html: {
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const src = groups[0].contents.html.trim();
        let alt;
        if (groups[1]) {
          alt = groups[1].contents.html.trim();
        }
        return `<img${src ? ` src="${src}"` : ""}${
          alt ? ` alt="${alt}"` : ""
        }>`;
      },
    },
  },
};

const captionRule: PartialRule = {
  name: "caption",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children.length) {
          return "";
        } else if (node.type === "block") {
          return children;
        }
        return `<figcaption>${children}</figcaption>`;
      },
      block(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<figure>${children}</figure>`;
      },
    },
  },
};

const stepsRule: PartialRule = {
  name: "steps",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<li>${children}</li>`;
      },
      block(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<ol>${children}</ol>`;
      },
    },
  },
};

const pointsRule: PartialRule = {
  name: "points",
  outputs: {
    html: {
      line(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<li>${children}</li>`;
      },
      block(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<ul>${children}</ul>`;
      },
    },
  },
};

const blockquoteRule: PartialRule = {
  name: "blockquote",
  outputs: {
    html: {
      block(node) {
        const children = node.contents.html.trim();
        if (!children) {
          return "";
        }
        return `<blockquote>${children}</blockquote>`;
      },
    },
  },
};

const codeRule: PartialRule = {
  name: "code",
  outputs: {
    html: {
      literal(node) {
        if (node.type !== "text") {
          return "";
        }
        return node.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      },
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return `<code>${children}</code>`;
      },
    },
  },
};

const codeblockRule: PartialRule = {
  name: "codeblock",
  outputs: {
    html: {
      literal(node) {
        if (node.type !== "text") {
          return "";
        }
        return node.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      },
      inline(node) {
        const groups = node.contents;
        if (groups.length === 0) {
          return "";
        }
        const language =
          groups.length > 1 ? groups[0].contents.html.trim() : "";
        const children = groups[groups.length - 1].contents.html.trim();
        const className = language ? `language-${language}` : "";
        return `<pre><code class="${className}">${children}</code></pre>`;
      },
      line(node) {
        return node.contents.html.trim();
      },
    },
  },
};

const escapeRule = {
  outputs: {
    html: {
      inline() {
        return (this as any).name;
      },
    },
  },
};

const lineBreakRule: PartialRule = {
  name: "\n",
  outputs: {
    html: {
      inline() {
        return "<br>";
      },
    },
  },
};

export const escapeRules: PartialRule[] = [
  { ...escapeRule, name: "\\" },
  { ...escapeRule, name: "{" },
  { ...escapeRule, name: "}" },
  { ...escapeRule, name: "|" },
  lineBreakRule,
];

export const rules: PartialRule[] = [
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

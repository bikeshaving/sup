import { PartialRule } from "../index";

export const initial = { html: "" };

export const defaultRule: PartialRule = {
  outputs: {
    html: {
      truncate: "aroundMain",
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        return groups[groups.length - 1].data.html.trim();
      },
      text(node) {
        if (node.newline) {
          return "";
        }
        return node.value
          .replace("&", "&amp;")
          .replace("<", "&lt;")
          .replace(">", "&gt;")
          .replace('"', "&quot;");
      },
      line(line) {
        if (line.name != null) {
          return line.data.html + "\n";
        }
        const children = line.data.html.trim();
        if (!children) {
          return "";
        }
        return `<p>${children}</p>\n`;
      },
      join(a, b) {
        return a + b;
      },
    },
  },
};

const endRule: PartialRule = {
  name: "end",
  outputs: {
    html: {
      tag() {
        return "";
      },
    },
  },
};

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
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
      tag() {
        return "<hr>";
      },
    },
  },
};

const strongRule: PartialRule = {
  name: "b",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<strong>${children}</strong>`;
      },
    },
  },
};

const emRule: PartialRule = {
  name: "i",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<em>${children}</em>`;
      },
    },
  },
};

const strikeRule: PartialRule = {
  name: "strike",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<strike>${children}</strike>`;
      },
    },
  },
};

const linkRule: PartialRule = {
  name: "link",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const href = groups[0].data.html.trim();
        const children = groups[groups.length - 1].data.html.trim();
        return `<a${href ? ` href="${href}"` : ""}>${children}</a>`;
      },
    },
  },
};

const imageRule: PartialRule = {
  name: "image",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const src = groups[0].data.html.trim();
        let alt;
        if (groups[1]) {
          alt = groups[1].data.html.trim();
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
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const figcaption =
          groups.length > 1
            ? `<figcaption>${groups[
                groups.length - 1
              ].data.html.trim()}</figcaption>`
            : "<figcaption></figcaption>";
        const figure = groups[0].data.html.trim();
        return `<figure>${figure}${figcaption}</figure>`;
      },
    },
  },
};

const stepsRule: PartialRule = {
  name: "steps",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<ol>${children}</ol>`;
      },
      line(line) {
        const children = line.data.html.trim();
        if (!children) {
          return "";
        }
        return `<li>${children}</li>`;
      },
    },
  },
};

const pointsRule: PartialRule = {
  name: "points",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<ul>${children}</ul>`;
      },
      line(line) {
        const children = line.data.html.trim();
        if (!children) {
          return "";
        }
        return `<li>${children}</li>`;
      },
    },
  },
};

const blockquoteRule: PartialRule = {
  name: "blockquote",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<blockquote>${children}</blockquote>`;
      },
    },
  },
};

const codeRule: PartialRule = {
  name: "code",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<code>${children}</code>`;
      },
    },
  },
};

const codeblockRule: PartialRule = {
  name: "codeblock",
  outputs: {
    html: {
      tag(node) {
        const groups = node.children;
        if (groups.length === 0) {
          return "";
        }
        const language = groups.length > 1 ? groups[0].rawChildren.trim() : "";
        const children = groups[groups.length - 1].rawChildren.trim() + "\n";
        const className = language ? `language-${language}` : "";
        return `<pre><code class="${className}">${children}</code></pre>`;
      },
      line(line) {
        return line.data.html.replace(/^\n/, "");
      },
    },
  },
};

const escapeRule = {
  outputs: {
    html: {
      tag() {
        return (this as any).name;
      },
    },
  },
};

const lineBreakRule: PartialRule = {
  name: "\n",
  outputs: {
    html: {
      tag() {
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

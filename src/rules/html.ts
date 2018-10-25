import { PartialRule } from "../index";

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
        if (!children) {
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

export const rootRule: PartialRule = {
  outputs: {
    html: {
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
    },
  },
};

const h1Rule: PartialRule = {
  name: "h1",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h1>${children}</h1>`;
      },
    },
  },
};

const h2Rule: PartialRule = {
  name: "h2",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h2>${children}</h2>`;
      },
    },
  },
};

const h3Rule: PartialRule = {
  name: "h3",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h3>${children}</h3>`;
      },
    },
  },
};

const h4Rule: PartialRule = {
  name: "h4",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h4>${children}</h4>`;
      },
    },
  },
};

const h5Rule: PartialRule = {
  name: "h5",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h5>${children}</h5>`;
      },
    },
  },
};

const h6Rule: PartialRule = {
  name: "h6",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<h6>${children}</h6>`;
      },
    },
  },
};

const hrRule: PartialRule = {
  name: "hr",
  outputs: {
    html: {
      inline(_scope, parent) {
        return parent.contents.html + "<hr>";
      },
    },
  },
};

const strongRule: PartialRule = {
  name: "b",
  outputs: {
    html: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return parent.contents.html + `<strong>${children}</strong>`;
      },
    },
  },
};

const emRule: PartialRule = {
  name: "i",
  outputs: {
    html: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return parent.contents.html + `<em>${children}</em>`;
      },
    },
  },
};

const strikeRule: PartialRule = {
  name: "strike",
  outputs: {
    html: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return parent.contents.html + `<strike>${children}</strike>`;
      },
    },
  },
};

const linkRule: PartialRule = {
  name: "link",
  outputs: {
    html: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const href = groups[0].contents.html.trim();
        const children = groups[groups.length - 1].contents.html.trim();
        return (
          parent.contents.html +
          `<a${href ? ` href="${href}"` : ""}>${children}</a>`
        );
      },
    },
  },
};

const imageRule: PartialRule = {
  name: "image",
  outputs: {
    html: {
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const src = groups[0].contents.html.trim();
        let alt;
        if (groups[1]) {
          alt = groups[1].contents.html.trim();
        }
        return (
          parent.contents.html +
          `<img${src ? ` src="${src}"` : ""}${alt ? ` alt="${alt}"` : ""}>`
        );
      },
    },
  },
};

const captionRule: PartialRule = {
  name: "caption",
  outputs: {
    html: {
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children.length) {
          return parent.contents.html;
        } else if (scope.type === "block") {
          return parent.contents.html + children;
        } else if (scope.revision) {
          return parent.contents.html + `<p>${children}</p>`;
        }
        return parent.contents.html + `<figcaption>${children}</figcaption>`;
      },
      block(scope) {
        const children = scope.contents.html.trim();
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
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<li>${children}</li>`;
      },
      block(scope) {
        const children = scope.contents.html.trim();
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
      line(scope, parent) {
        const children = scope.contents.html.trim();
        if (!children) {
          return parent.contents.html;
        }
        return parent.contents.html + `<li>${children}</li>`;
      },
      block(scope) {
        const children = scope.contents.html.trim();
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
      block(scope) {
        const children = scope.contents.html.trim();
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
      literal(node, parent) {
        if (node.type !== "text") {
          return parent.contents.html;
        }
        return (
          parent.contents.html +
          node.value
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
        );
      },
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const children = groups[groups.length - 1].contents.html.trim();
        return parent.contents.html + `<code>${children}</code>`;
      },
    },
  },
};

const codeblockRule: PartialRule = {
  name: "codeblock",
  outputs: {
    html: {
      literal(node, parent) {
        if (node.type !== "text") {
          return parent.contents.html;
        }
        return (
          parent.contents.html +
          node.value
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
        );
      },
      inline(scope, parent) {
        const groups = scope.groups;
        if (groups.length === 0) {
          return parent.contents.html;
        }
        const language =
          groups.length > 1 ? groups[0].contents.html.trim() : "";
        const children = groups[groups.length - 1].contents.html.trim();
        const className = language ? `language-${language}` : "";
        return (
          parent.contents.html +
          `<pre><code class="${className}">${children}</code></pre>`
        );
      },
      line(scope, parent) {
        return parent.contents.html + scope.contents.html.trim();
      },
    },
  },
};

const escapeRule: PartialRule = {
  outputs: {
    html: {
      inline(_scope, parent) {
        return parent.contents.html + (this as any).name;
      },
    },
  },
};

const lineBreakRule: PartialRule = {
  name: "\n",
  outputs: {
    html: {
      inline(_scope, parent) {
        return parent.contents.html + "<br>";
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

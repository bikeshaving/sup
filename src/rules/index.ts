import { createImplicitGroup, createImplicitTag } from "../builder";
import {
  ContentToken,
  ParseError,
  PartialRule,
  PartialRuleMap,
  TagToken,
} from "../types";

export const initial = {
  errors: [],
  html: "",
  text: "",
};

export function splitTokensBeforeWhere(
  tokens: ContentToken[],
  fn: (ContentToken) => boolean,
) {
  const before: ContentToken[] = [];
  let beginCount = 0;
  let found = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (beginCount <= 0 && fn(token)) {
      found = i;
      break;
    } else {
      if (token.type === "tag") {
        // TODO: stop hard-coding "begin" and "end"
        if (token.name === "begin") {
          beginCount++;
        } else if (token.name === "end") {
          beginCount = Math.max(0, beginCount - 1);
        }
      }
      before.push(token);
    }
  }
  const after = found === -1 ? [] : tokens.slice(found);
  return [before, after];
}

export const defaultRule: PartialRule = {
  group(token: TagToken, tokens: ContentToken[]): [TagToken, ContentToken[]] {
    if (this.type !== "inline") {
      const [contents, tokens1] = splitTokensBeforeWhere(
        tokens,
        (t) => t.newline,
      );
      if (contents.length > 0) {
        const groups = token.groups.concat([createImplicitGroup(contents)]);
        token = { ...token, groups };
      }
      return [token, tokens1];
    }
    return [token, tokens];
  },
  childState(state, token) {
    return {
      ...state,
      namepath: state.namepath.concat(token.name),
      lineStart: false,
      preventBlock: true,
    };
  },
  textState(state, token) {
    return {
      ...state,
      lineStart: token.newline || !token.text.trim(),
      preventBlock:
        (!!token.text.trim() || state.preventBlock) && !token.newline,
    };
  },
  nextState(state) {
    return {
      ...state,
      lineStart: false,
      preventBlock: true,
    };
  },
  outputs: {
    text: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.text.trim();
        if (this.type !== "inline") {
          return children + "\n";
        }
        return children;
      },
      text(token) {
        return token.text;
      },
      line(text) {
        if (text.trim()) {
          return text.trim() + "\n";
        }
        return "";
      },
      join(a, b) {
        return a + b;
      },
    },
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        return groups[groups.length - 1].data.html.trim();
      },
      text(token) {
        return token.text
          .replace("&", "&amp;")
          .replace("<", "&lt;")
          .replace(">", "&gt;")
          .replace('"', "&quot;");
      },
      line(html) {
        if (html.trim()) {
          return `<p>${html.trim()}</p>`;
        }
        return "";
      },
      join(a, b) {
        return a + b;
      },
    },
    errors: {
      tag(token) {
        const errors: ParseError[] = [];
        if (this === this.interpreter.preventBlockRule) {
          errors.push({
            message: `"${token.name}" is a block rule and cannot appear here`,
            position: token.position,
          });
        } else if (this === this.interpreter.defaultRule) {
          errors.push({
            message: `Unknown tag "${token.name}"`,
            position: token.position,
          });
        }
        return token.groups.reduce(
          (newErrors, group) => newErrors.concat(group.data.errors || []),
          errors,
        );
      },
      text() {
        return null;
      },
      line(errors) {
        return errors;
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

const beginRule: PartialRule = {
  type: "block",
  childState(state: any) {
    state = this.interpreter.defaultRule.childState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  nextState(state: any) {
    state = this.interpreter.defaultRule.nextState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  group(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]] {
    [token, tokens] = this.interpreter.defaultRule.group.apply(this, arguments);
    const childTagRef = token.groups[0];
    if (!childTagRef) {
      return [token, tokens];
    }
    const childTagName = childTagRef.rawContents.trim();
    const childRule = this.interpreter.getRule(childTagName, state);
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      // TODO: stop hard-coding "end"
      (t) => t.name === "end",
    );
    let childGroups = token.groups.slice(1);
    if (contents.length) {
      childGroups = childGroups.concat([createImplicitGroup(contents)]);
    }
    if (childRule.type !== "inline") {
      const childTag = createImplicitTag(
        childTagName,
        childGroups,
        childTagRef,
      );
      const group = createImplicitGroup([childTag]);
      token = { ...token, groups: token.groups.slice(0, 1).concat([group]) };
    } else {
      token = {
        ...token,
        groups: [...token.groups.slice(0, 1), ...childGroups],
      };
    }
    return [token, tokens1];
  },
  outputs: {
    text: {
      tag(token) {
        const groups = token.groups;
        if (groups.length <= 1) {
          return "\n";
        }
        return groups[groups.length - 1].data.text.trim() + "\n";
      },
    },
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length <= 1) {
          return "";
        }
        return groups[groups.length - 1].data.html.trim();
      },
    },
  },
};

const endRule: PartialRule = {
  type: "block",
  outputs: {
    text: {
      tag() {
        return "";
      },
    },
    html: {
      tag() {
        return "";
      },
    },
  },
};

const documentRule: PartialRule = {
  type: "main",
};

const h1Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h1>${html.trim()}</h1>`;
      },
    },
  },
};

const h2Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h2>${html.trim()}</h2>`;
      },
    },
  },
};

const h3Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h3>${html.trim()}</h3>`;
      },
    },
  },
};

const h4Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h4>${html.trim()}</h4>`;
      },
    },
  },
};

const h5Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h5>${html.trim()}</h5>`;
      },
    },
  },
};

const h6Rule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      line(html) {
        return `<h6>${html.trim()}</h6>`;
      },
    },
  },
};

const hrRule: PartialRule = {
  type: "block",
  outputs: {
    html: {
      tag() {
        return "<hr />";
      },
    },
  },
};

const strongRule: PartialRule = {
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<strong>${children}</strong>`;
      },
    },
  },
};

const emphasisRule: PartialRule = {
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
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
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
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
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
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
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const src = groups[0].data.html.trim();
        const alt = groups[1] ? groups[1].data.html.trim() || " " : " ";
        return `<img${src ? ` src="${src}"` : ""}${
          alt ? ` alt="${alt}"` : ""
        }>`;
      },
    },
  },
};

const itemRule: PartialRule = {
  type: "block",
  childState(state) {
    state = this.interpreter.defaultRule.childState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  nextState(state) {
    state = this.interpreter.defaultRule.nextState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  group(
    token: TagToken,
    tokens: ContentToken[],
    state: any,
  ): [TagToken, ContentToken[]] {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      (t) => this.interpreter.getRule(t.name, state) === this,
    );
    if (contents.length) {
      const group = createImplicitGroup(contents);
      token = { ...token, groups: token.groups.concat([group]) };
      return [token, tokens1];
    }
    return [token, tokens];
  },
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<li>${children}</li>`;
      },
    },
  },
};

const stepsRule: PartialRule = {
  type: "multiline",
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<ol>${children}</ol>`;
      },
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const pointsRule: PartialRule = {
  type: "multiline",
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const children = groups[groups.length - 1].data.html.trim();
        return `<ul>${children}</ul>`;
      },
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const blockquoteRule: PartialRule = {
  type: "multiline",
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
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
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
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
  type: "block",
  group(token: TagToken, tokens: ContentToken[]): [TagToken, ContentToken[]] {
    return [token, tokens];
  },
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const language = groups.length > 1 ? groups[0].rawContents.trim() : "";
        const children = groups[groups.length - 1].rawContents.trim() + "\n";
        const className = `hljs${language ? ` language-${language}` : ""}`;
        return `<pre><code class="${className}">${children}</code></pre>`;
      },
      text(token) {
        return token.text
          .replace("&", "&amp;")
          .replace("<", "&lt;")
          .replace(">", "&gt;");
      },
      line(html) {
        return html.replace(/^\n/, "");
      },
    },
  },
};

const escapeRule: PartialRule = {
  outputs: {
    text: {
      tag(token) {
        return token.name;
      },
    },
    html: {
      tag(token) {
        return token.name;
      },
    },
  },
};

const nonBreakingSpaceRule: PartialRule = {
  outputs: {
    text: {
      tag() {
        return "\u00a0";
      },
    },
    html: {
      tag() {
        return "&nbsp;";
      },
    },
  },
};

const lineBreakRule: PartialRule = {
  outputs: {
    text: {
      tag() {
        return "\n";
      },
    },
    html: {
      tag() {
        return "<br />";
      },
    },
  },
};

export const escapeRules: PartialRuleMap = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": nonBreakingSpaceRule,
  "\n": lineBreakRule,
};

export const rules: PartialRuleMap = {
  begin: beginRule,
  end: endRule,
  document: documentRule,
  h1: h1Rule,
  h2: h2Rule,
  h3: h3Rule,
  h4: h4Rule,
  h5: h5Rule,
  h6: h6Rule,
  hr: hrRule,
  b: strongRule,
  i: emphasisRule,
  strike: strikeRule,
  link: linkRule,
  image: imageRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule,
  ...escapeRules,
};

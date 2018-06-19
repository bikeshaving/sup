import {
  ContentToken,
  createImplicitGroup,
  createImplicitTag,
  ParseError,
  TagToken,
} from "../parser";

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

export const defaultRule = {
  isBlock: false,
  group(token: TagToken, tokens: ContentToken[]): [TagToken, ContentToken[]] {
    if (this.isBlock) {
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
        return groups[groups.length - 1].data.text.trim();
      },
      text(token) {
        return token.text;
      },
      line(line) {
        if (line.data.text.trim()) {
          return line.data.text.trim() + "\n";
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
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        } else if (line.data.html.trim()) {
          return `<p>${line.data.html.trim()}</p>`;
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
      line(line) {
        return line.data.errors;
      },
      join(a, b) {
        return b != null ? a.concat(b) : a;
      },
    },
  },
};
const beginRule = {
  isBlock: true,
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
    if (childRule.isBlock) {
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
          return "";
        }
        return groups[groups.length - 1].data.text.trim();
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

const endRule = {
  isBlock: true,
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

const documentRule = {
  isBlock: true,
};

const h1Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h1>${line.data.html.trim()}</h1>`;
      },
    },
  },
};

const h2Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h2>${line.data.html.trim()}</h2>`;
      },
    },
  },
};

const h3Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h3>${line.data.html.trim()}</h3>`;
      },
    },
  },
};

const h4Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h4>${line.data.html.trim()}</h4>`;
      },
    },
  },
};

const h5Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h5>${line.data.html.trim()}</h5>`;
      },
    },
  },
};

const h6Rule = {
  isBlock: true,
  outputs: {
    html: {
      line(line) {
        if (!line.wrap) {
          return line.data.html;
        }
        return `<h6>${line.data.html.trim()}</h6>`;
      },
    },
  },
};

const hrRule = {
  isBlock: true,
  outputs: {
    html: {
      tag() {
        return "<hr />";
      },
    },
  },
};

const strongRule = {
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

const emphasisRule = {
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

const strikeRule = {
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

const linkRule = {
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

const imageRule = {
  outputs: {
    html: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return "";
        }
        const src = groups[0].data.text.trim();
        const alt = groups[1] ? groups[1].data.html.trim() || " " : " ";
        return `<img${src ? ` src="${src}"` : ""}${
          alt ? ` alt="${alt}"` : ""
        }>`;
      },
    },
  },
};

const itemRule = {
  isBlock: true,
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

const stepsRule = {
  isBlock: true,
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

const pointsRule = {
  isBlock: true,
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

const blockquoteRule = {
  isBlock: true,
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

const codeRule = {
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

const codeblockRule = {
  isBlock: true,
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
        let language;
        if (groups.length > 1) {
          language = groups[0].data.text.trim();
        }
        const children = groups[groups.length - 1].data.html;
        return `<pre><code class="hljs${
          language ? ` language-${language}` : ""
        }">${children}</code></pre>`;
      },
      text(token) {
        return token.text
          .replace("&", "&amp;")
          .replace("<", "&lt;")
          .replace(">", "&gt;");
      },
      line(line) {
        return line.data.html.replace(/^\n/, "");
      },
    },
  },
};

const escapeRule = {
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

const nonBreakingSpaceRule = {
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

const lineBreakRule = {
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

export const escapeRules = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": nonBreakingSpaceRule,
  "\n": lineBreakRule,
};

export const rules = {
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

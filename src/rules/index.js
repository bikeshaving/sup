export function splitTokensBeforeWhere(tokens, fn) {
  const before = [];
  let beginCount = 0;
  let found = -1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (beginCount <= 0 && fn(token)) {
      found = i;
      break;
    } else {
      if (token.name === "begin") {
        beginCount++;
      } else if (token.name === "end") {
        beginCount = Math.max(0, beginCount - 1);
      }
      before.push(token);
    }
  }
  const after = found === -1 ? [] : tokens.slice(found);
  return [before, after];
}

export function makeImplicitGroup(contents) {
  const start = contents[0].position && contents[0].position.start;
  const end =
    contents[contents.length - 1].position &&
    contents[contents.length - 1].position.end;
  return {
    type: "group",
    implicit: true,
    contents,
    position: { start, end },
  };
}

export function makeImplicitTag(tagName, groups, position = {}) {
  return {
    type: "tag",
    name: tagName,
    implicit: true,
    groups,
    position,
  };
}

const beginRule = {
  block: true,
  childState(state, token) {
    state = this.defaultRule.childState.call(this, state, token);
    return { ...state, preventBlock: false };
  },
  group(token, tokens, interpreter, state) {
    [token, tokens] = this.defaultRule.group.call(
      this,
      token,
      tokens,
      interpreter,
    );
    const tagName = token.groups[0]
      ? interpreter.interpretTokens(token.groups[0].contents).text.trim()
      : "";
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      t => t.name === "end",
    );
    let childGroups = token.groups.slice(1);
    if (contents.length) {
      childGroups = childGroups.concat([makeImplicitGroup(contents)]);
    }
    const childRule = interpreter.getRule(tagName, state.namepath);
    if (childRule.block) {
      const childTag = makeImplicitTag(
        tagName,
        childGroups,
        token.groups[0] ? token.groups[0].position : null,
      );
      const group = makeImplicitGroup([childTag]);
      token = { ...token, groups: token.groups.slice(0, 1).concat([group]) };
    } else {
      token = {
        ...token,
        groups: token.groups.slice(0, 1).concat(childGroups),
      };
    }
    return [token, tokens1];
  },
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
};

const endRule = {
  block: true,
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
};

const documentRule = {
  block: true,
};

const h1Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h1>${line.data.html.trim()}</h1>`;
    },
  },
};

const h2Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h2>${line.data.html.trim()}</h2>`;
    },
  },
};

const h3Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h3>${line.data.html.trim()}</h3>`;
    },
  },
};

const h4Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h4>${line.data.html.trim()}</h4>`;
    },
  },
};

const h5Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h5>${line.data.html.trim()}</h5>`;
    },
  },
};

const h6Rule = {
  block: true,
  html: {
    line(line) {
      if (!line.wrap) {
        return line.data.html.trim();
      }
      return `<h6>${line.data.html.trim()}</h6>`;
    },
  },
};

const hrRule = {
  block: true,
  html: {
    tag() {
      return "<hr/>";
    },
  },
};

const strongRule = {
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
};

const emphasisRule = {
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
};

const strikeRule = {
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
};

const linkRule = {
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      const attrs = groups[0].data.html.trim();
      const children = groups[groups.length - 1].data.html.trim();
      return `<a${attrs ? ` href="${attrs}"` : ""}>${children}</a>`;
    },
  },
};

const imageRule = {
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      const src = groups[0].data.text.trim();
      const alt = groups[1] ? groups[1].data.html.trim() : "";
      return `<img${src ? ` src="${src}"` : ""}${alt ? ` alt="${alt}"` : ""}>`;
    },
  },
};

const itemRule = {
  block: true,
  childState(state, token) {
    state = this.defaultRule.childState.call(this, state, token);
    return { ...state, preventBlock: false };
  },
  nextState(state) {
    state = this.defaultRule.nextState.call(this, state);
    return { ...state, preventBlock: false };
  },
  group(token, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      t => t.name === token.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      token = { ...token, groups: token.groups.concat([group]) };
      return [token, tokens1];
    }
    return [token, tokens];
  },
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
};

const stepsRule = {
  block: true,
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
  childRules: {
    "-": itemRule,
  },
};

const pointsRule = {
  block: true,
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
  childRules: {
    "-": itemRule,
  },
};

const blockquoteRule = {
  block: true,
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
};

const codeRule = {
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
};

const codeblockRule = {
  block: true,
  group(token, tokens) {
    return [token, tokens];
  },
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
      const children = groups[groups.length - 1].data.html.replace(/^\n/, "");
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
      return line.data.html;
    },
  },
};

const tableCellRule = {
  group(token, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      t => t.newline || t.name === token.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      token = { ...token, groups: token.groups.concat([group]) };
      return [token, tokens1];
    }
    return [token, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "<td></td>";
      }
      const children = groups[groups.length - 1].data.html.trim();
      return `<td>${children}</td>`;
    },
  },
};

const tableHeaderCellRule = {
  group(token, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      t => t.newline || t.name === token.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      token = { ...token, groups: token.groups.concat([group]) };
      return [token, tokens1];
    }
    return [token, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "<th></th>";
      }
      const children = groups[groups.length - 1].data.html.trim();
      return `<th>${children}</th>`;
    },
  },
};

const tableHeaderRule = {
  block: true,
  html: {
    line(line) {
      if (line.data.html.trim()) {
        return `<tr>${line.data.html.trim()}</tr>`;
      }
      return "";
    },
  },
  childRules: {
    "|": tableHeaderCellRule,
  },
};

const tableRule = {
  block: true,
  group(token, tokens, interpreter) {
    const groups = token.groups;
    if (groups.length === 0) {
      return [token, tokens];
    }
    const [before, after] = splitTokensBeforeWhere(
      groups[groups.length - 1].contents,
      t => t.type === "tag" || t.text.trim(),
    );
    const headerTag = makeImplicitTag("__header", [], null);
    const contents = before.concat([headerTag]).concat(after);
    token = {
      ...token,
      groups: token.groups.concat([makeImplicitGroup(contents)]),
    };
    return [token, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      const children = groups[groups.length - 1].data.html.trim();
      return `<table>${children}</table>`;
    },
    line(line) {
      if (!line.wrap) {
        return line.data.html;
      } else if (line.data.html.trim()) {
        return `<tr>${line.data.html.trim()}</tr>`;
      }
      return "";
    },
  },
  childRules: {
    "|": tableCellRule,
    __header: tableHeaderRule,
  },
};

const escapeRule = {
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
};

const nonBreakingSpaceRule = {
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
};

const lineBreakRule = {
  text: {
    tag() {
      return "\n";
    },
  },
  html: {
    tag() {
      return "<br>";
    },
  },
};

export const escapeRules = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "`": escapeRule,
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
  table: tableRule,
  ...escapeRules,
};

export const defaultRule = {
  block: false,
  group(token, tokens, interpreter) {
    if (this.block) {
      const [contents, tokens1] = splitTokensBeforeWhere(
        tokens,
        t => t.newline,
      );
      token =
        contents.length > 0
          ? {
              ...token,
              groups: token.groups.concat([makeImplicitGroup(contents)]),
            }
          : token;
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
  nextState(state, token) {
    return {
      ...state,
      lineStart: false,
      preventBlock: true,
    };
  },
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
      return token.groups.reduce(
        (errors, group) => errors.concat(group.data.errors || []),
        [],
      );
    },
    text() {
      return [];
    },
    line(line) {
      return line.data.errors || [];
    },
    join(a, b) {
      return a.concat(b);
    },
  },
};

function isNewline(text) {
  return /^(\r\n|\r|\n)$/.test(text);
}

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
  state(state) {
    return { ...state, preventBlock: false };
  },
  group(tag, tokens, interpreter) {
    [tag, tokens] = interpreter.defaultRule.group.call(
      this,
      tag,
      tokens,
      interpreter,
    );
    const tagName = tag.groups[0]
      ? interpreter.interpretTokens(tag.groups[0].contents).text.trim()
      : "";
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === "end",
    );
    let childGroups = tag.groups.slice(1);
    if (contents.length) {
      childGroups = childGroups.concat([makeImplicitGroup(contents)]);
    }
    const childRule = interpreter.getRule(tagName);
    if (childRule.block) {
      const childTag = makeImplicitTag(
        tagName,
        childGroups,
        tag.groups[0] ? tag.groups[0].position : null,
      );
      const group = makeImplicitGroup([childTag]);
      tag = { ...tag, groups: tag.groups.slice(0, 1).concat([group]) };
    } else {
      tag = { ...tag, groups: tag.groups.slice(0, 1).concat(childGroups) };
    }
    return [tag, tokens1];
  },
  text: {
    tag(token) {
      const groups = token.groups;
      if (groups.length <= 1) {
        return "";
      }
      return groups[groups.length - 1].text.trim();
    },
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length <= 1) {
        return "";
      }
      return groups[groups.length - 1].html.trim();
    },
  },
};

const endRule = {
  block: true,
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
      const children = groups[groups.length - 1].html.trim();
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
      const children = groups[groups.length - 1].html.trim();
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
      const children = groups[groups.length - 1].html.trim();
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
      const attrs = groups[0].html.trim();
      const children = groups[groups.length - 1].html.trim();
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
      const src = groups[0].text.trim();
      const alt = groups[1] ? groups[1].html.trim() : "";
      return `<img${src ? ` src="${src}"` : ""}${alt ? ` alt="${alt}"` : ""}>`;
    },
  },
};

const itemRule = {
  block: true,
  state(state) {
    return { ...state, preventBlock: false };
  },
  group(tag, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === tag.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      tag = { ...tag, groups: tag.groups.concat([group]) };
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      const children = groups[groups.length - 1].html.trim();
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
      const children = groups[groups.length - 1].html.trim();
      return `<ol>${children}</ol>`;
    },
  },
  rules: {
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
      const children = groups[groups.length - 1].html.trim();
      return `<ul>${children}</ul>`;
    },
  },
  rules: {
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
      const children = groups[groups.length - 1].html.trim();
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
      const children = groups[groups.length - 1].html.trim();
      return `<code>${children}</code>`;
    },
  },
};

const codeblockRule = {
  block: true,
  group(tag, tokens) {
    return [tag, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      let language;
      if (groups.length > 1) {
        language = groups[0].text.trim();
      }
      const children = groups[groups.length - 1].html.replace(/^\n/, "");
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
  group(tag, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => isNewline(token.text) || token.name === tag.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      tag = { ...tag, groups: tag.groups.concat([group]) };
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "<td></td>";
      }
      const children = groups[groups.length - 1].html.trim();
      return `<td>${children}</td>`;
    },
  },
};

const tableHeaderCellRule = {
  group(tag, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => isNewline(token.text) || token.name === tag.name,
    );
    if (contents.length) {
      const group = makeImplicitGroup(contents);
      tag = { ...tag, groups: tag.groups.concat([group]) };
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  html: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "<th></th>";
      }
      const children = groups[groups.length - 1].html.trim();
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
  rules: {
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
      const children = groups[groups.length - 1].html.trim();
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
  rules: {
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
  b: strongRule,
  i: emphasisRule,
  strike: strikeRule,
  h1: h1Rule,
  h2: h2Rule,
  h3: h3Rule,
  h4: h4Rule,
  h5: h5Rule,
  h6: h6Rule,
  hr: hrRule,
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
  group(tag, tokens, interpreter) {
    if (this.block) {
      const [contents, tokens1] = splitTokensBeforeWhere(
        tokens,
        token => token.text === "\n",
      );
      tag =
        contents.length > 0
          ? { ...tag, groups: tag.groups.concat([makeImplicitGroup(contents)]) }
          : tag;
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  state(state) {
    return { ...state, preventBlock: true };
  },
  text: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return "";
      }
      return groups[groups.length - 1].text.trim();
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
      return groups[groups.length - 1].html.trim();
    },
    text(token) {
      return token.text
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("'", "&apos;")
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
};

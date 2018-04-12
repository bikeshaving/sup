// TODO: delete this
function removeLeadingWhitespace(contents) {
  let first = contents[0];
  if (first.type === "text") {
    first = {
      ...first,
      text: first.text.replace(/^\s/, "")
    };
    return [first].concat(contents.slice(1));
  }
  return contents;
}

function splitTokensBeforeWhere(tokens, fn) {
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

function makeImplicitGroup(contents) {
  const start = contents[0].position && contents[0].position.start;
  const end =
    contents[contents.length - 1].position &&
    contents[contents.length - 1].position.end;
  return {
    type: "group",
    implicit: true,
    contents,
    position: { start, end }
  };
}

function makeImplicitTag(tagName, groups, position = {}) {
  return {
    type: "tag",
    name: tagName,
    implicit: true,
    groups,
    position
  };
}

const beginRule = {
  group(tag, tokens, interpreter) {
    [tag, tokens] = interpreter.defaultRule.group(tag, tokens, interpreter);
    const tagName = tag.groups[0]
      ? interpreter.text(tag.groups[0].contents).trim()
      : "";
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === "end"
    );
    let childGroups = tag.groups.slice(1);
    if (contents.length) {
      childGroups = childGroups.concat([makeImplicitGroup(contents)]);
    }
    const childTag = makeImplicitTag(
      tagName,
      childGroups,
      tag.groups[0] ? tag.groups[0].position : null
    );
    const group = makeImplicitGroup([childTag]);
    tag = { ...tag, groups: tag.groups.slice(0, 1).concat([group]) };
    // NOTE: return childTag and not tag to elide begin completely?
    return [tag, tokens1];
  },
  html(tag, state, interpreter) {
    return interpreter.html(tag.groups[tag.groups.length - 1].contents, state);
  }
};

const endRule = {
  html(tag, stack) {
    return stack;
  }
};

const documentRule = {
  tag: null,
  split: false,
  block: true,
  text(tag, state, interpreter) {
    state = interpreter.defaultRule.text(tag, state, interpreter);
    return { ...state, endDocument: true };
  }
};

const h1Rule = {
  tag: "h1",
  lineTag: null,
  block: true
};

const h2Rule = {
  tag: "h2",
  lineTag: null,
  block: true
};

const strongRule = {
  tag: "strong"
};

const emphasisRule = {
  tag: "em"
};

const strikeRule = {
  tag: "strike"
};

const linkRule = {
  tag: "a",
  getAttrs(tag, state, interpreter) {
    const href = tag.groups[0]
      ? interpreter.text(tag.groups[0].contents).trim()
      : "";
    return { href };
  }
};

const dashRule = {
  tag: "li",
  block: true,
  split: false,
  group(tag, tokens) {
    const [contents, tokens1] = splitTokensBeforeWhere(
      tokens,
      token => token.name === "-"
    );
    const group = makeImplicitGroup(contents);
    tag = { ...tag, groups: tag.groups.concat([group]) };
    return [tag, tokens1];
  }
};

const stepsRule = {
  tag: "ol",
  block: true,
  split: false,
  rules: {
    "-": dashRule
  }
};

const pointsRule = {
  tag: "ul",
  block: true,
  split: false,
  rules: {
    "-": dashRule
  }
};

const blockquoteRule = {
  tag: "blockquote",
  split: false,
  block: true
};

const codeRule = {
  tag: "code"
};

const codeblockRule = {
  tag: "pre",
  lineTag: null,
  split: false,
  block: true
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
  link: linkRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule
};

export const defaultRule = {
  group(tag, tokens, interpreter) {
    if (tag.groups.length === 0) {
      const [contents, tokens1] = splitTokensBeforeWhere(
        tokens,
        token => token.text === "\n"
      );
      tag =
        contents.length > 0
          ? { ...tag, groups: [makeImplicitGroup(contents)] }
          : tag;
      return [tag, tokens1];
    }
    return [tag, tokens];
  },
  text(tag, state, interpreter) {
    if (tag.groups.length === 0) {
      return state;
    }
    const lastGroup = tag.groups[tag.groups.length - 1];
    let contents = lastGroup.contents;
    if (lastGroup.implicit) {
      contents = removeLeadingWhitespace(lastGroup.contents);
    }
    return interpreter.text(contents, state);
  },
  tag: null,
  lineTag: "p",
  split: true,
  block: false,
  getAttrs() {
    return null;
  },
  html(tag) {
    return tag.groups[tag.groups.length - 1].html;
  }
};

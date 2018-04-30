import React from "react";

export function trim(arr) {
  if (typeof arr === "string") {
    return arr.trim();
  } else if (arr.length === 0 || React.isValidElement(arr)) {
    return arr;
  }
  if (arr.length === 1) {
    let elem = arr[0];
    if (typeof elem === "string") {
      arr = [elem.trim()];
    }
  } else {
    let first = arr[0];
    if (typeof first === "string") {
      first = first.trimLeft();
    }
    let last = arr[arr.length - 1];
    if (typeof last === "string") {
      last = last.trimRight();
    }
    arr = [first, ...arr.slice(1, -1), last];
  }
  return arr.filter(el => el);
}

const beginRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length <= 1) {
        return null;
      }
      return trim(groups[groups.length - 1].data.react);
    },
  },
};

const endRule = {
  react: {
    tag() {
      return null;
    },
  },
};

const h1Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h1>{trim(line.data.react)}</h1>;
    },
  },
};

const h2Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h2>{trim(line.data.react)}</h2>;
    },
  },
};

const h3Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h3>{trim(line.data.react)}</h3>;
    },
  },
};

const h4Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h4>{trim(line.data.react)}</h4>;
    },
  },
};

const h5Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h5>{trim(line.data.react)}</h5>;
    },
  },
};

const h6Rule = {
  react: {
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      }
      return <h6>{trim(line.data.react)}</h6>;
    },
  },
};

const hrRule = {
  react: {
    tag() {
      return <hr />;
    },
  },
};

const strongRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <strong>{children}</strong>;
    },
  },
};

const emphasisRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <em>{children}</em>;
    },
  },
};

const strikeRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <strike>{children}</strike>;
    },
  },
};

const linkRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const href = groups[0].data.text.trim();
      const children = trim(groups[groups.length - 1].data.react);
      return <a href={href}>{children}</a>;
    },
  },
};

const imageRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const src = groups[0].data.text.trim();
      const alt = groups[1] ? groups[1].data.text.trim() : "";
      return <img src={src} alt={alt} />;
    },
  },
};

const itemRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <li>{children}</li>;
    },
  },
};

const stepsRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <ol>{children}</ol>;
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const pointsRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <ul>{children}</ul>;
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const blockquoteRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <blockquote>{children}</blockquote>;
    },
  },
};

const codeRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <code>{children}</code>;
    },
  },
};

const codeblockRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      let language;
      if (groups.length > 1) {
        language = groups[0].data.text.trim();
      }
      let children = groups[groups.length - 1].data.react;
      if (children[0] && typeof children[0] === "string") {
        children = [children[0].replace(/^\n/, ""), ...children.slice(1)];
      }
      return (
        <pre>
          <code className={"hljs" + (language ? ` language-${language}` : "")}>
            {children}
          </code>
        </pre>
      );
    },
    line(line) {
      return line.data.react;
    },
  },
};

const tableCellRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return <td />;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <td>{children}</td>;
    },
  },
};

const tableHeaderCellRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return <th />;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <th>{children}</th>;
    },
  },
};

const tableHeaderRule = {
  react: {
    line(line) {
      if (trim(line.data.react).length) {
        return <tr>{trim(line.data.react)}</tr>;
      }
      return null;
    },
  },
  childRules: {
    "|": tableHeaderCellRule,
  },
};

const tableRule = {
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      const children = trim(groups[groups.length - 1].data.react);
      return <table>{children}</table>;
    },
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      } else if (trim(line.data.react).length) {
        return <tr>{trim(line.data.react)}</tr>;
      }
      return null;
    },
  },
  childRules: {
    "|": tableCellRule,
    __header: tableHeaderRule,
  },
};

const escapeRule = {
  react: {
    tag(token) {
      return token.name;
    },
  },
};

const nonBreakingSpaceRule = {
  react: {
    tag() {
      return "\u00a0";
    },
  },
};

const lineBreakRule = {
  react: {
    tag() {
      return <br />;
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
  react: {
    tag(token) {
      const groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      return trim(groups[groups.length - 1].data.react);
    },
    text(token) {
      return token.text;
    },
    line(line) {
      if (!line.wrap) {
        return line.data.react;
      } else if (trim(line.data.react).length) {
        return <p>{trim(line.data.react)}</p>;
      }
      return [];
    },
    join(a, b) {
      a = a == null ? [] : a;
      a = React.isValidElement(a) ? [a] : a;
      return b != null ? a.concat(b) : a;
    },
  },
};

import React from "react";

export function trim(arr: string | React.ReactElement[]) {
  if (typeof arr === "string") {
    return arr.trim();
  } else if (arr == null || arr.length === 0 || React.isValidElement(arr)) {
    return arr;
  }
  if (arr.length === 1) {
    const elem = arr[0];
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
  return arr.filter((el) => el);
}

const beginRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length <= 1) {
          return null;
        }
        return trim(groups[groups.length - 1].data.react);
      },
    },
  },
};

const endRule = {
  outputs: {
    react: {
      tag() {
        return null;
      },
    },
  },
};

const h1Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h1 key={"l" + i}>{trim(line.data.react)}</h1>;
      },
    },
  },
};

const h2Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h2 key={"l" + i}>{trim(line.data.react)}</h2>;
      },
    },
  },
};

const h3Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h3 key={"l" + i}>{trim(line.data.react)}</h3>;
      },
    },
  },
};

const h4Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h4 key={"l" + i}>{trim(line.data.react)}</h4>;
      },
    },
  },
};

const h5Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h5 key={"l" + i}>{trim(line.data.react)}</h5>;
      },
    },
  },
};

const h6Rule = {
  outputs: {
    react: {
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        }
        return <h6 key={"l" + i}>{trim(line.data.react)}</h6>;
      },
    },
  },
};

const hrRule = {
  outputs: {
    react: {
      tag(token) {
        return <hr key={token.position.start.offset} />;
      },
    },
  },
};

const strongRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <strong key={token.position.start.offset}>{children}</strong>;
      },
    },
  },
};

const emphasisRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <em key={token.position.start.offset}>{children}</em>;
      },
    },
  },
};

const strikeRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <strike key={token.position.start.offset}>{children}</strike>;
      },
    },
  },
};

const linkRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const href = groups[0].data.text.trim();
        const children = trim(groups[groups.length - 1].data.react);
        return (
          <a href={href} key={token.position.start.offset}>
            {children}
          </a>
        );
      },
    },
  },
};

const imageRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const src = groups[0].data.text.trim();
        const alt = groups[1] ? groups[1].data.text.trim() || " " : " ";
        return <img src={src} alt={alt} key={token.position.start.offset} />;
      },
    },
  },
};

const itemRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <li key={token.position.start.offset}>{children}</li>;
      },
    },
  },
};

const stepsRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <ol key={token.position.start.offset}>{children}</ol>;
      },
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const pointsRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <ul key={token.position.start.offset}>{children}</ul>;
      },
    },
  },
  childRules: {
    "-": itemRule,
  },
};

const blockquoteRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return (
          <blockquote key={token.position.start.offset}>{children}</blockquote>
        );
      },
    },
  },
};

const codeRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <code key={token.position.start.offset}>{children}</code>;
      },
    },
  },
};

const codeblockRule = {
  outputs: {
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
        const children = groups[groups.length - 1].data.react;
        return (
          <pre key={token.position.start.offset}>
            <code
              className={"hljs" + (language ? ` language-${language}` : "")}
            >
              {children}
            </code>
          </pre>
        );
      },
      line(line, i) {
        let children = line.data.react;
        if (children[0] && typeof children[0] === "string") {
          children = [children[0].replace(/^\n/, ""), ...children.slice(1)];
        }
        return <React.Fragment key={"l" + i}>{children}</React.Fragment>;
      },
    },
  },
};

const tableCellRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return <td key={token.position.start.offset} />;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <td key={token.position.start.offset}>{children}</td>;
      },
    },
  },
};

const tableHeaderCellRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return <th key={token.position.start.offset} />;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <th key={token.position.start.offset}>{children}</th>;
      },
    },
  },
};

const tableHeaderRule = {
  outputs: {
    react: {
      line(line, i) {
        if (trim(line.data.react).length) {
          return <tr key={"l" + i}>{trim(line.data.react)}</tr>;
        }
        return null;
      },
    },
  },
  childRules: {
    "|": tableHeaderCellRule,
  },
};

// TODO: fix table warnings Y THO
const tableRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        const children = trim(groups[groups.length - 1].data.react);
        return <table key={token.position.start.offset}>{children}</table>;
      },
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        } else if (trim(line.data.react).length) {
          return <tr key={"l" + i}>{trim(line.data.react)}</tr>;
        }
        return null;
      },
    },
  },
  childRules: {
    "|": tableCellRule,
    __header: tableHeaderRule,
  },
};

const escapeRule = {
  outputs: {
    react: {
      tag(token) {
        return token.name;
      },
    },
  },
};

const nonBreakingSpaceRule = {
  outputs: {
    react: {
      tag() {
        return "\u00a0";
      },
    },
  },
};

const lineBreakRule = {
  outputs: {
    react: {
      tag(token) {
        return <br key={token.position.start.offset} />;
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
  outputs: {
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
      line(line, i) {
        if (!line.wrap) {
          return (
            <React.Fragment key={"l" + i}>{line.data.react}</React.Fragment>
          );
        } else if (trim(line.data.react).length) {
          return <p key={"l" + i}>{trim(line.data.react)}</p>;
        }
        return null;
      },
      join(a, b) {
        a = a == null ? [] : a;
        a = React.isValidElement(a) ? [a] : a;
        return b != null ? a.concat(b) : a;
      },
    },
  },
};

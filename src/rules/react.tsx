import React from "react";
import { PartialRule, PartialRuleMap } from "../types";

export const initial = { react: [] };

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
        return trim(groups[groups.length - 1].outputs.react);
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
      line(react, i) {
        return <h1 key={"l" + i}>{trim(react)}</h1>;
      },
    },
  },
};

const h2Rule = {
  outputs: {
    react: {
      line(react, i) {
        return <h2 key={"l" + i}>{trim(react)}</h2>;
      },
    },
  },
};

const h3Rule = {
  outputs: {
    react: {
      line(react, i) {
        return <h3 key={"l" + i}>{trim(react)}</h3>;
      },
    },
  },
};

const h4Rule = {
  outputs: {
    react: {
      line(react, i) {
        return <h4 key={"l" + i}>{trim(react)}</h4>;
      },
    },
  },
};

const h5Rule = {
  outputs: {
    react: {
      line(react, i) {
        return <h5 key={"l" + i}>{trim(react)}</h5>;
      },
    },
  },
};

const h6Rule = {
  outputs: {
    react: {
      line(react, i) {
        return <h6 key={"l" + i}>{trim(react)}</h6>;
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const href = groups[0].outputs.text.trim();
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const src = groups[0].outputs.text.trim();
        const alt = groups[1] ? groups[1].outputs.text.trim() || " " : " ";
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
        const children = trim(groups[groups.length - 1].outputs.react);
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
          language = groups[0].outputs.text.trim();
        }
        const children = groups[groups.length - 1].outputs.react;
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
      line(react, i) {
        if (react[0] && typeof react[0] === "string") {
          react = [react[0].replace(/^\n/, ""), ...react.slice(1)];
        }
        return <React.Fragment key={"l" + i}>{react}</React.Fragment>;
      },
    },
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

export const rules: PartialRuleMap = {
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
  ...escapeRules,
};

export const defaultRule: PartialRule = {
  outputs: {
    react: {
      tag(token) {
        const groups = token.groups;
        if (groups.length === 0) {
          return null;
        }
        return trim(groups[groups.length - 1].outputs.react);
      },
      text(token) {
        return token.text;
      },
      line(react, i) {
        if (trim(react).length) {
          return <p key={"l" + i}>{trim(react)}</p>;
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

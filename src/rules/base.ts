import {
  createImplicitGroup,
  createImplicitTag,
  PartialRule,
  PartialRuleMap,
  Rule,
} from "../index";

// TODO: move this to interpreter?
export const defaultRule: PartialRule = {
  consume(prev) {
    return (
      !["default", "inline"].includes(this.type) &&
      (prev == null || prev.type !== "text" || !prev.newline)
    );
  },
  childState(state, token) {
    return {
      ...state,
      path: [...state.path, token.name],
      midline: !["multiline", "main", "begin"].includes(this.type),
    };
  },
  textState(state, token) {
    return {
      ...state,
      midline: (state.midline || !!token.text.trim()) && !token.newline,
    };
  },
  nextState(state) {
    if (this.type === "main") {
      let truncate = {};
      for (const outputName of Object.keys(this.outputs)) {
        truncate = {
          ...truncate,
          [outputName]: this.outputs[outputName].truncate,
        };
      }
      state = { ...state, truncate };
    }
    return {
      ...state,
      midline: ["default", "inline"].includes(this.type),
    };
  },
};

function consumeBegin(this: Rule, prev, next, state) {
  return (
    next.type !== "tag" ||
    this.interpreter.getRule(next.name, state).type !== "end"
  );
}

function rearrangeBegin(this: Rule, token, state) {
  let implicitGroup = token.groups.find((group) => !!group.implicit);
  if (!implicitGroup) {
    return token;
  }
  const groups = token.groups.filter((group) => !group.implicit);
  let childTagRef = groups[0];
  if (!childTagRef) {
    const [refContents, groupContents] = this.interpreter.splitTokensWith(
      this,
      implicitGroup.contents,
      state,
      (prev) => prev == null || prev.type !== "text" || !prev.newline,
    );
    if (!refContents.length || !groupContents.length) {
      return token;
    }
    childTagRef = createImplicitGroup(refContents);
    implicitGroup = createImplicitGroup(groupContents);
  }
  const childTagName = childTagRef.rawContents.trim();
  const childRule = this.interpreter.getRule(childTagName, state);
  const childGroups = groups.slice(1).concat(implicitGroup);
  if (childRule.type === "multiline" || childRule.type === "main") {
    const childTag = createImplicitTag(childTagName, childGroups, childTagRef);
    const group = createImplicitGroup([childTag]);
    token = { ...token, groups: [childTagRef, group] };
  } else {
    token = { ...token, groups: [childTagRef, ...childGroups] };
  }
  return token;
}

const beginRule: PartialRule = {
  type: "begin",
  name: "begin",
  consume: consumeBegin,
  rearrange: rearrangeBegin,
};

const multilineItemRule: PartialRule = {
  type: "multiline",
  name: "-",
  consume(prev, next, state) {
    return (
      next.type !== "tag" || this.interpreter.getRule(next.name, state) !== this
    );
  },
};

const listRule: PartialRule = {
  type: "begin",
  name: "list",
  consume: consumeBegin,
  rearrange: rearrangeBegin,
  childRules: {
    "-": multilineItemRule,
  },
};

const endRule: PartialRule = {
  type: "end",
  name: "end",
};

const documentRule: PartialRule = {
  type: "main",
  name: "document",
};

const h1Rule: PartialRule = {
  type: "line",
  name: "h1",
};

const h2Rule: PartialRule = {
  type: "line",
  name: "h2",
};

const h3Rule: PartialRule = {
  type: "line",
  name: "h3",
};

const h4Rule: PartialRule = {
  type: "line",
  name: "h4",
};

const h5Rule: PartialRule = {
  type: "line",
  name: "h5",
};

const h6Rule: PartialRule = {
  type: "line",
  name: "h6",
};

const hrRule: PartialRule = {
  type: "line",
  name: "hr",
};

const strongRule: PartialRule = {
  type: "inline",
  name: "strong",
};

const emRule: PartialRule = {
  type: "inline",
  name: "em",
};

const strikeRule: PartialRule = {
  type: "inline",
  name: "strike",
};

const linkRule: PartialRule = {
  type: "inline",
  name: "link",
};

const imageRule: PartialRule = {
  type: "inline",
  name: "image",
};

const captionRule: PartialRule = {
  type: "revision",
  name: "caption",
};

const stepsRule: PartialRule = {
  type: "multiline",
  name: "steps",
};

const pointsRule: PartialRule = {
  type: "multiline",
  name: "points",
};

const blockquoteRule: PartialRule = {
  type: "multiline",
  name: "blockquote",
};

const codeRule: PartialRule = {
  type: "inline",
  name: "code",
};

const codeblockRule: PartialRule = {
  type: "line",
  name: "codeblock",
  consume() {
    return false;
  },
};

// TODO: how to name escape rules
const escapeRule: PartialRule = {
  type: "inline",
};

export const escapeRules: PartialRuleMap = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "|": escapeRule,
  " ": escapeRule,
  "\n": escapeRule,
};

export const rules: PartialRuleMap = {
  begin: beginRule,
  list: listRule,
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
  i: emRule,
  strike: strikeRule,
  link: linkRule,
  image: imageRule,
  caption: captionRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule,
  ...escapeRules,
};

import {
  createImplicitGroup,
  createImplicitTag,
  PartialRule,
  PartialRuleMap,
  Rule,
} from "../index";

export const defaultRule: PartialRule = {
  type: "inline",
  consume(prev, next) {
    return (
      this.type !== "inline" &&
      (prev == null || prev.type !== "text" || !prev.newline)
    );
  },
  childState(state, token) {
    return {
      ...state,
      path: [...state.path, token.name],
      midBlock: !["multiblock", "main", "begin"].includes(this.type),
    };
  },
  textState(state, token) {
    return {
      ...state,
      midBlock: (!!token.text.trim() || state.midBlock) && !token.newline,
    };
  },
  nextState(state, token) {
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
      midBlock: this.type === "inline",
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
  if (childRule.type === "multiblock" || childRule.type === "main") {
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
  consume: consumeBegin,
  rearrange: rearrangeBegin,
};

const describeRule: PartialRule = {
  type: "begin",
  consume: consumeBegin,
  rearrange: rearrangeBegin,
};

const multilineItemRule: PartialRule = {
  type: "multiblock",
  consume(prev, next, state) {
    return (
      next.type !== "tag" || this.interpreter.getRule(next.name, state) !== this
    );
  },
};

const listRule: PartialRule = {
  type: "begin",
  consume: consumeBegin,
  rearrange: rearrangeBegin,
  childRules: {
    "-": multilineItemRule,
  },
};

const endRule: PartialRule = {
  type: "end",
};

const documentRule: PartialRule = {
  type: "main",
};

const h1Rule: PartialRule = {
  type: "block",
};

const h2Rule: PartialRule = {
  type: "block",
};

const h3Rule: PartialRule = {
  type: "block",
};

const h4Rule: PartialRule = {
  type: "block",
};

const h5Rule: PartialRule = {
  type: "block",
};

const h6Rule: PartialRule = {
  type: "block",
};

const hrRule: PartialRule = {
  type: "block",
};

const strongRule: PartialRule = {
  type: "inline",
};

const emphasisRule: PartialRule = {
  type: "inline",
};

const strikeRule: PartialRule = {
  type: "inline",
};

const linkRule: PartialRule = {
  type: "inline",
};

const imageRule: PartialRule = {
  type: "inline",
};

const captionRule: PartialRule = {
  type: "revision",
};

const stepsRule: PartialRule = {
  type: "multiblock",
};

const pointsRule: PartialRule = {
  type: "multiblock",
};

const blockquoteRule: PartialRule = {
  type: "multiblock",
};

const codeRule: PartialRule = {
  type: "inline",
};

const codeblockRule: PartialRule = {
  type: "block",
  consume() {
    return false;
  },
};

const escapeRule: PartialRule = {
  type: "inline",
};

const nonBreakingSpaceRule: PartialRule = {
  type: "inline",
};

const lineBreakRule: PartialRule = {
  type: "inline",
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
  describe: describeRule,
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
  i: emphasisRule,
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

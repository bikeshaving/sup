import { createImplicitGroup, createImplicitTag } from "../builder";
import { ParseError, PartialRule, PartialRuleMap } from "../types";

export const defaultRule: PartialRule = {
  consume(token) {
    return this.type !== "inline" && (token.type !== "text" || !token.newline);
  },
  childState(state, token) {
    return {
      ...state,
      path: state.path.concat(token.name),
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
};

const beginRule: PartialRule = {
  type: "begin",
  childState(state: any) {
    state = this.interpreter.defaultRule.childState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  nextState(state: any) {
    state = this.interpreter.defaultRule.nextState.apply(this, arguments);
    return { ...state, preventBlock: false };
  },
  consume(token, state) {
    return (
      this.interpreter.endRule != null &&
      (token.type !== "tag" ||
        this.interpreter.getRule(token.name, state) !==
          this.interpreter.endRule)
    );
  },
  rearrange(token, state) {
    let implicitGroup = token.groups.find((group) => !!group.implicit);
    if (!implicitGroup) {
      return token;
    }
    const groups = token.groups.filter((group) => !group.implicit);
    let childTagRef = groups[0];
    if (!childTagRef) {
      const [
        childTagRefContents,
        implicitGroupContents,
      ] = this.interpreter.splitTokensWhere(
        implicitGroup.contents,
        this,
        state,
        (t) => t.type === "text" && t.newline,
      );
      if (!childTagRefContents.length || !implicitGroupContents.length) {
        return token;
      }
      childTagRef = createImplicitGroup(childTagRefContents);
      implicitGroup = createImplicitGroup(implicitGroupContents);
    }
    const childTagName = childTagRef.rawContents.trim();
    const childRule = this.interpreter.getRule(childTagName, state);
    const childGroups = groups.slice(1).concat(implicitGroup);
    if (childRule.type !== "inline") {
      const childTag = createImplicitTag(
        childTagName,
        childGroups,
        childTagRef,
      );
      const group = createImplicitGroup([childTag]);
      token = {
        ...token,
        groups: [childTagRef, group],
      };
    } else {
      token = {
        ...token,
        groups: [childTagRef, ...childGroups],
      };
    }
    return token;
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
  consume(token, state) {
    return (
      token.type !== "tag" ||
      this.interpreter.getRule(token.name, state) !== this
    );
  },
};

const stepsRule: PartialRule = {
  type: "multiline",
  childRules: {
    "-": itemRule,
  },
};

const pointsRule: PartialRule = {
  type: "multiline",
  childRules: {
    "-": itemRule,
  },
};

const blockquoteRule: PartialRule = {
  type: "multiline",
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

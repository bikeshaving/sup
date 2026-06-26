import { PartialRule } from "../index";
import { defineRule, Groups } from "./define";

// A section's text is its heading followed by its body.
const sectionText = (g: Groups): string => {
  const inner = [g.head.text, g.body.text].filter(Boolean).join("\n");
  return inner ? inner + "\n" : "";
};

// \begin opens a paired block, closed by \end, and renders through the rule its
// line names (first group, else the line tail). It does only lifetime + delegation.
const beginRule = defineRule({
  name: "begin",
  delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
  delimiting: { opens: { close: "end" } },
});

// \end carries nothing — it is recognized by matching an open block's `close`.
const endRule: PartialRule = {
  name: "end",
};

const documentRule: PartialRule = {
  name: "document",
  endOutput: true,
};

const captionRule: PartialRule = {
  name: "caption",
  reviseLine: true,
};

// \- is self-delimiting: a new \- closes the current item; the enclosing \end
// closes it via the framework's descendant-unwind (no hard-coded closer name).
const multilineItemRule = defineRule({
  name: "-",
  delimiting: { self: { rank: 0 } },
});

// steps/points are content rules delegated to by \begin; they carry their item
// child rule but never collect themselves.
const stepsRule: PartialRule = {
  name: "steps",
  childRules: [multilineItemRule],
};

const pointsRule: PartialRule = {
  name: "points",
  childRules: [multilineItemRule],
};

// \section is self-delimiting: it runs until the next \section (or a shallower
// \subsection's ancestor), or EOF, with no \end. heading:true gates its opener
// line as the heading (g.head); the collected lines are the body (g.body). Its
// html/elements rendering lives in those rule files (merged by name), so the
// channels exist; only delimiting and text (always present) belong here.
const sectionRule = defineRule({
  name: "section",
  delimiting: { self: { rank: 1, heading: true } },
  outputs: { text: { block: sectionText } },
});

// \subsection shares the "section" family at rank 2, so opening one nests inside
// an open \section but is closed by the next \section or \subsection.
const subsectionRule = defineRule({
  name: "subsection",
  delimiting: { self: { rank: 2, family: "section", heading: true } },
  outputs: { text: { block: sectionText } },
});

export const rules = [
  beginRule,
  endRule,
  documentRule,
  captionRule,
  stepsRule,
  pointsRule,
  sectionRule,
  subsectionRule,
];


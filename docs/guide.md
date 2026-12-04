# Sup: a guide

Sup is an extensible markup language. This guide is for someone who has never
used it. For the normative rules see [the specification](spec.bs); for how the
rule engine is built see [the rule system](rule-system.md).

## What Sup is

Most markup languages compile a document into **one** output: Markdown gives you
HTML, LaTeX gives you a PDF. Sup treats a document as a source that projects
**simultaneously** into *several* typed outputs from a single parse:

- rendered **HTML**
- a structured **element tree**
- extracted **metadata**
- non-fatal **diagnostics**, with source positions
- plain **text**

There is no separate pass for each. One `interpret()` call builds them together.
That is the whole idea: your content and your data are the same document, and you
never have to choose between prose ergonomics and structured data.

## Your first parse

```bash
npm install @b9g/sup
```

```javascript
import {Interpreter} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const interpreter = new Interpreter(base);
const result = interpreter.interpret("\\h1 Hello, \\b{world}");

result.html;      // "<h1>Hello, <strong>world</strong></h1>"
result.text;      // "Hello, world\n"
result.elements;  // [{type: "h1", children: [...]}]
result.metadata;  // whatever your rules extract
result.errors;    // [] — non-fatal diagnostics
```

An `Interpreter` is built from a list of **rule extensions**. `base` is the set
of base rules that ships with Sup; it is a starting point, not a requirement, and
you can extend, trim, or replace it.

## Writing Sup

A tag is a backslash and a word. It may be followed by brace groups:

```
The next word is \i{italic}. \b{This sentence is bold.}
\link{https://example.com}{This is a link.}
```

When certain tags lead a line, they act on the whole line. **Newlines are
significant: one line is one paragraph.** You cannot hard-wrap a paragraph.

```
\h1 This line is a heading.
This is an ordinary paragraph.
```

Brace groups cannot span lines. For content that runs across many lines,
`\begin` and `\end` gather the lines between them into a block named by the word
after `\begin`:

```
\begin ul
\- one source
\- many representations
\end
```

A backslash before a significant character (`\`, `{`, `}`, `|`) escapes it, so
`\{` is a literal brace. When a tag needs text exactly as written, delimit its
group with pipes instead of braces; the contents are left unparsed:

```
\code|\b{this is not interpreted}|
```

Broken input is never fatal. A stray brace renders literally *and* reports a
diagnostic in `errors` — the document still produces complete output.

## Define your own tags

A rule binds a tag name to a contribution in **any** output. Because a rule can
fill more than one output, the *same* tag can render **and** yield structured
data — from the same parse:

```javascript
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const rating = defineRule({
  name: "rating",
  outputs: {
    html: {
      inline: (g) =>
        g.length === 0
          ? ""
          : `<span class="stars">${"★".repeat(+g[0].text)}</span>`,
    },
    elements: {
      inline: (g) =>
        g.length === 0 ? [] : [{type: "rating", props: {value: +g[0].text}}],
    },
  },
});

const interpreter = new Interpreter([...base, {rules: [rating]}]);
const result = interpreter.interpret("I rate it \\rating{5}.");

result.html;      // '<p>I rate it <span class="stars">★★★★★</span>.</p>'
result.elements;  // [..., {type: "rating", props: {value: 5}}, ...]
```

A rule fills **slots** per output. The slots are the levels a tag can occupy:

| slot | when it applies | example |
| --- | --- | --- |
| `inline` | a span inside a line | `\b{bold}` |
| `line` | the tag leads a line, and replaces the line's default `<p>` | `\h1 Title` |
| `block` | wraps the lines collected by a block | `\begin ul … \end` |
| `literal` | a raw token (used for escaping) | text inside `\code` |

`g` gives you the tag's groups: `g[0]`, `g[1]`, … are positional, and `g.body`
is the primary one. Each group exposes **every** output, so a rule can read one
output to build another — `\link` takes its URL from `g[0].text` and its body
from `g[1].html`.

> **Guard your slots.** In an editor a document is half-typed: while the user is
> typing `\rating`, the group does not exist yet. Always handle `g.length === 0`.

## Blocks: how `\begin` and `\end` work

A tag that wraps many lines needs only a `block` slot. It receives everything
the block collected and returns the wrapper:

```javascript
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const aside = defineRule({
  name: "aside",
  outputs: {
    html: {block: (g) => `<aside>${g.body.html}</aside>`},
  },
});

const interpreter = new Interpreter([...base, {rules: [aside]}]);

interpreter.interpret(
  "\\begin aside\nFirst \\b{line}.\n\\h2 A heading\n\\end\n",
).html;
// "<aside><p>First <strong>line</strong>.</p><h2>A heading</h2></aside>"
```

The `aside` rule contains no open or close logic, and it never learns that it
was inside a `\begin`. That works because the engine asks the rule of whichever
tag starts a line two separate questions, and `\begin` is simply a rule that
answers both:

```javascript
defineRule({
  name: "begin",
  delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
  delimiting: {opens: {close: "end"}},
});
```

- **`delegate` — who renders this block?** `\begin aside` answers `"aside"`,
  read from its own line (or from a group, so `\begin{aside}` works too). A rule
  with no `delegate` renders its own block.
- **`delimiting` — how long does this block last?** `opens: {close: "end"}`
  says: keep collecting lines until one starts with the tag named `end`.

So every block carries two names. The **opener** (`begin`) decides its
lifetime; the **block name** (`aside`) decides how it renders.

### Grouping

A block moves through four phases. Each time a new line starts, the engine asks
the opener's rule for the next phase, given the tag that starts the incoming
line:

| situation | phase | effect |
| --- | --- | --- |
| the block was just created | `opening` | the `\begin aside` line contributes nothing |
| a line that does not start with `\end` | `collecting` | the line goes inside the block |
| a line that starts with `\end` | `closing` | the `\end` line contributes nothing |
| the line after that | `closed` | the block renders and is handed to its parent |

`\end` is an empty rule. It is recognized only because its name matches the
`close` that the opener declared — which is why the engine never has to know
the words `begin` or `end`, and why you can rename or translate them.

A line-leading tag with no `delimiting` takes the same path: its block is never
collecting, so it closes on the next line. That is why `\aside one line` works
with no extra code.

### Delegation

Once a block is named `aside`, that name is used for three things:

- **The wrapper.** When the block closes, `aside`'s `block` slot runs for every
  output.
- **The plain lines inside.** They render through `aside`'s `line` slot if it
  has one, and otherwise become `<p>`. A tagged line inside, like `\h2`, uses
  its own rule.
- **Scope.** Lines inside are scoped to `aside`, so a rule can declare
  `childRules` — tags that exist only inside it, the way `\-` exists only
  inside a list.

Filling `line` as well as `block` is how the lists turn plain lines into items:

```javascript
const checklist = defineRule({
  name: "checklist",
  outputs: {html: {
    block: (g) => `<ul class="checklist">${g.body.html}</ul>`,
    line: (g) => `<li>${g.body.html}</li>`,
  }},
});
// \begin checklist
// Buy milk
// Walk dog
// \end
// → <ul class="checklist"><li>Buy milk</li><li>Walk dog</li></ul>
```

### Nesting, and blocks without `\end`

Open blocks sit on a stack, and an incoming line is checked against the
innermost one first, so an `\end` closes the nearest `\begin`. A block still
open at the end of the document is closed there and renders normally.

A rule can also delimit itself. `\section` and `\-` declare
`delimiting: {self: {rank}}`: the block runs until the next tag of the same
family at the same or a shallower rank, with no `\end`. A self-delimiting block
also closes when a block that encloses it does, so the last `\-` of a list ends
at the list's `\end` without either rule naming the other.

The [rule-system reference](rule-system.md) has the full `defineRule` contract.

## Metadata

Tags declared **before `\begin document`** never render — they become the
document's structured record. A rule with a `dataType` collects the lines under
it:

```
\title Why Sup is interesting
\begin author
\name Ada Lovelace
\email ada@example.com
\end
\begin tags
markup
documents
\end
\begin document
The body of the document goes here.
\end
```

With rules for `title`, `author` (an `object`) and `tags` (an `array`):

```javascript
const rules = [
  {name: "title"},
  {name: "tags", dataType: "array"},
  {name: "author", dataType: "object",
   childRules: [{name: "name"}, {name: "email"}]},
];
```

`result.metadata` is:

```json
{
  "title": "Why Sup is interesting",
  "author": {"name": "Ada Lovelace", "email": "ada@example.com"},
  "tags": ["markup", "documents"]
}
```

The prose and the record come out of the same parse. There is no front matter to
keep in sync with the body.

## Why the word-free core matters

The interpreter hard-codes **no tag names and no output types**. It knows about
slots, groups, outputs, and block phases — never about `\h1` or `\b`. Even
`\begin` is an ordinary rule.

That is not a purity exercise. It means the entire vocabulary is a **swappable
name table**, so you can translate the language itself without touching the
engine:

```javascript
import {Interpreter, defineRule} from "@b9g/sup";
import {block, html} from "@b9g/sup/rules";

const gras = defineRule({
  name: "gras",
  outputs: {html: {inline: (g) =>
    g.length === 0 ? "" : `<strong>${g.body.html}</strong>`}},
});
const titre = defineRule({
  name: "titre",
  outputs: {html: {line: (g) =>
    g.body.html ? `<h1>${g.body.html}</h1>` : ""}},
});

// Same engine, same HTML machinery — a different name table.
const french = new Interpreter([
  block,
  {initial: html.initial, defaultRule: html.defaultRule, rules: [gras, titre]},
]);

french.interpret("\\titre Bonjour\nLe mot est \\gras{important}.").html;
// "<h1>Bonjour</h1><p>Le mot est <strong>important</strong>.</p>"
```

Note the shape: `html.initial` and `html.defaultRule` are the *output's*
machinery (escaping, paragraph wrapping); the rules are the *vocabulary*. Swap
the vocabulary and you have a different language on the same engine. The same
move lets a platform define a domain-specific tag set instead of bending
Markdown.

## Using Sup in an editor

Interpretation is **incremental**. `interpretPartial` returns a small state you
can keep per line and resume from, so an editor can reinterpret a document as it
is typed rather than reparsing the whole thing.

```javascript
const state = interpreter.interpretPartial(textUpToThisLine);
// state is plain JSON — serialize it, keep one per line
const snapshot = JSON.parse(JSON.stringify(state));

// Later, resume from that line. The result is identical to a full parse.
const final = interpreter.interpretPartial(rest, snapshot, {endOfInput: true});
```

Two guarantees make this usable:

- The state is **plain data** — it survives JSON serialization.
- Resuming is **non-destructive** — it does not mutate the snapshot you pass, so
  you can reuse the same per-line states on every edit.

Newlines reset the lexer's stack, so **line boundaries are natural resume
points**. For syntax highlighting, use the real tokenizer so your highlighter can
never drift from the parser:

```javascript
import {Lexer} from "@b9g/sup";
Array.from(new Lexer("\\b{hi}"));
// tag:"\b"  boundary:"{"  text:"hi"  boundary:"}"
```

## Where to go next

- The [playground](https://github.com/bikeshaving/sup) — one document, every
  output, side by side.
- The [specification](spec.bs) — the normative rules and the conformance suite.
- The [rule system](rule-system.md) — how the engine and `defineRule` work.

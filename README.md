# Sup

*A simple markup language.*

Sup is an ergonomic and extensible markup language. A document is parsed **once** and projects **simultaneously** into every output its rules define — rendered HTML, a structured element tree, extracted metadata, and diagnostics. Your content and your data are the same document.

## One parse, many outputs

```javascript
import {Interpreter} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const interpreter = new Interpreter(base);
const result = interpreter.interpret("\\h1 Hello, \\b{world}");

result.html;      // "<h1>Hello, <strong>world</strong></h1>"
result.text;      // "Hello, world\n"
result.elements;  // [{type: "h1", children: [...]}]
result.metadata;  // whatever your rules extract
result.errors;    // non-fatal diagnostics, with source positions
```

There is no separate pass for the HTML, the tree, and the data. One `interpret()` call hands you all of them, built together. That is the whole idea: a document is not source that compiles to *one* output — it is a source that projects into *many* at once.

Interpretation is also incremental. `interpretPartial` returns a small, serializable state you can keep per line and resume from, so Sup can run inside an editor and reinterpret a document as it is typed.

## Nothing is built in

The interpreter hard-codes no tags and no output types. It has no special knowledge of `\h1`, `\b`, or even `\begin` — each is an ordinary rule, and the base rules are simply one set of rules.

Swap or extend that set and you change the language. Because the engine never refers to a tag by name, the entire vocabulary can be translated into another human language without touching the engine. Outputs are open the same way: no tag and no output is privileged.

## Syntax

A Sup document is plain text. A tag starts with a backslash (`\`), continues with a word naming the tag, and may be followed by brace-delimited groups (`{`, `}`):

```sup
The following word is in \i{italics}. \b{This sentence is in bold.}
\link{https://example.com}{This sentence is a link.}
```

When certain tags begin a line, they act on the whole line. Newlines are significant: one line is one paragraph.

```sup
\h1 This line is a heading.
This is regular text.
```

Brace groups cannot span lines. For content that runs across many lines, `\begin` and `\end` gather every line between them into one block, named by the word after `\begin`:

```sup
\begin ul
\- one source
\- many representations
\end
```

A tag's name is a word of letters and digits, in any script, or one symbol; it ends where the word does. A group must touch its tag, with no space between: `\b{bold}`, not `\b {bold}`. A backslash before a significant character escapes it (`\\`, `\{`). When a tag needs text exactly as written, its group is delimited by pipes instead of braces; the contents are left unparsed.

## Define your own tags

A rule maps a tag to a contribution in any output. Give it a slot per output, and the same tag both **renders** and **yields structured data** — from the same parse:

```javascript
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const rating = defineRule({
  name: "rating",
  outputs: {
    html: {inline: (g) => `<span class="stars">${"★".repeat(+g[0].text)}</span>`},
    elements: {inline: (g) => [{type: "rating", props: {value: +g[0].text}}]},
  },
});

const interpreter = new Interpreter([...base, {rules: [rating]}]);
const result = interpreter.interpret("I rate it \\rating{5}.");

result.html;      // '<p>I rate it <span class="stars">★★★★★</span>.</p>'
result.elements;  // [..., {type: "rating", props: {value: 5}}, ...]
```

You never have to choose between prose and structured data. One tag feeds both.

## Metadata

Tags declared before `\begin document` become the document's metadata. A rule with a `dataType` collects the lines under it, so a document carries its own structured record:

```sup
\title Why Sup is interesting
\begin author
\name Brian Kim
\email brian@example.com
\end
\begin tags
markup
documents
\end
\begin document
The body of the document goes here.
\end
```

Given rules for `title`, `author` (an `object`), and `tags` (an `array`), that document yields:

```json
{
  "title": "Why Sup is interesting",
  "author": {"name": "Brian Kim", "email": "brian@example.com"},
  "tags": ["markup", "documents"]
}
```

The prose and the record come out of the same parse. There is no front matter to keep in sync.

## Markdown, when you need it

Some places render Markdown and nothing else. The rules module has an opt-in `md` output for them:

```javascript
import {base, md} from "@b9g/sup/rules";

new Interpreter([...base, md]).interpret("\\h1 Hello, \\b{world}").md;
// "# Hello, **world**\n\n"
```

This README is `README.sup`, rendered with `npx sup README.sup --output md`.

## Install

```shell
npm install @b9g/sup
```

## Documentation

- [Guide](https://sup-lang.org/guide/) — what Sup is, defining your own tags, and why the word-free core matters
- [Specification](https://sup-lang.org/spec/) — the normative rules and the conformance suite
- [Rule system](https://sup-lang.org/rule-system/) — how the engine and `defineRule` work

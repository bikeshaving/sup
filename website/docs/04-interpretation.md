---
title: Interpretation
---

# Interpretation

Interpretation turns the token stream into one or more **outputs**. The
distinctive feature of Sup is that a single pass produces *all* configured
outputs at once: the standard configuration yields `text`, `html`, `elements`,
and `errors` together, and an extension adds `metadata`.

## Outputs

An **output** is a named channel with an initial value and a set of reducers.
Extensions contribute outputs; for example the HTML extension contributes the
`html` output initialized to `""`, and the elements extension contributes
`elements` initialized to `[]`. The result of interpreting a document is an
object mapping each output name to its final value.

## Scopes

As it consumes tokens, the interpreter maintains a stack of **scopes** mirroring
the structure in [Syntax tree](#syntax-tree):

- **root** — the document.
- **block** — a `\begin` … `\end` block (see [Blocks](#blocks)).
- **line** — a single line.
- **inline** — a tag and the groups applied to it.
- **group** — one brace or escape group.

Each scope holds a `contents` object — the in-progress value of every output for
that scope — plus its source `position` and the rule `path` it lives under. When
a scope finishes, it is **folded** into its parent: the parent’s contents are
recomputed from the child using the relevant rule.

## Rules and reducers

A **rule** describes how a tag behaves. The standard rules are matched by tag
name (`b`, `i`, `link`, `h1`, `begin`, …); a rule may also declare **aliases**.
For each output, a rule may provide up to four **reducer** functions, called at
different structural moments:

| Reducer | Called when | Folds a … | …into a |
|---------|-------------|-----------|---------|
| `literal` | a text/error/newline leaf is read | leaf | group or line |
| `inline` | an inline (tag + its groups) completes | inline | group or line |
| `line` | a line (or a block standing in for a line) completes | line | block or root |
| `block` | a block completes | block | (its own contents) |

Each reducer receives the finishing child scope and its parent, and returns the
parent’s **new contents** for that one output. Outputs are therefore built by
pure accumulation; a reducer that wants to ignore a child simply returns the
parent’s contents unchanged.

A rule does not need to define every reducer for every output. Anything it leaves
out falls back to the **default rule**, which defines the ordinary behavior of
text and inline tags.

## Rule resolution and scope paths

Tag names are resolved against the active rule set, which is **scoped**. A rule
may declare **child rules** that are only visible inside it. Each scope records a
**path** — the chain of enclosing rule names — and a name is resolved by walking
that path, so the same tag can mean different things in different contexts (for
example, `\-` is only a list item inside `\begin steps` or `\begin points`).

If no rule matches a name in the current scope, the **default rule** applies. An
empty-name tag never matches a rule and so always uses the default rule, which
emits nothing for it.

## The default behavior

The default rule defines what unmarked text and unknown inline tags do in each
standard output. The two most visible behaviors:

- **Edge trimming.** When an inline, line, or block is folded in, leading and
  trailing whitespace of its accumulated value is trimmed. This is why
  `\b{ bold }` and `\b{bold}` produce the same output.
- **Paragraphs.** A non-empty ordinary line becomes a paragraph. In `html` it is
  wrapped in `<p>…</p>`; in `elements` it becomes a line element that serializes
  the same way. An empty line contributes nothing.

```sup
this is \b{some} text
this is some other text
```

```html
<p>this is <strong>some</strong> text</p><p>this is some other text</p>
```

Plain text accumulates verbatim (HTML-escaped in the `html` output), inline tags
insert their rendered groups, and each line becomes its own paragraph. Tags that
change this behavior — headings, lists, blockquotes, captions — are described in
[Standard library](#standard-library); the block machinery they build on is
described next.

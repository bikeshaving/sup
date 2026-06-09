---
title: Outputs
---

# Outputs

Interpreting a document yields an object with one entry per configured output.
The standard rules configure four: `text`, `html`, `elements`, and `errors`. The
[metadata](#metadata) extension adds a fifth.

## text

A plain-text rendering with markup removed. Inline tags contribute their textual
content, and each line is terminated by a newline.

```sup
this is \b{some} text
this is some other text
```
```text
this is some text
this is some other text
```

## html

An HTML-string rendering. Text is entity-encoded (`&`, `<`, `>`, `"`, `'`), each
ordinary line becomes a `<p>`, and tags render as described in
[Standard library](#standard-library). The output is a single concatenated
string with no inter-element whitespace.

```html
<p>this is <strong>some</strong> text</p><p>this is some other text</p>
```

## elements

A JSON **element tree** — an array of nodes that a host can render to any target.
A node is either a **string** (literal text) or an object:

```
element ::= string
          | { type: string, props?: object, children?: element[] }
```

Lines that are not otherwise marked up are wrapped in a node of type `__line__`;
list items use `__item__` and captions `__caption__`. These underscore-delimited
types are *internal placeholders* that a renderer treats as paragraphs, list
items, and captions respectively. Named tags use ordinary types (`h1`, `link`,
`strong`, `image`, …).

```sup
\h1 Hello
World
```
```json
[
  { "type": "h1", "children": ["Hello"] },
  { "type": "__line__", "children": ["World"] }
]
```

Props carry tag arguments — for example a `link` node has `props.url`, and an
`image` node has `props.url` and `props.description`.

## errors

An array of diagnostics, each with a human-readable `message` and a source
`position`:

```
error ::= { message: string, position: { start: Point, end: Point } }
```

```sup
Hello { world }!
```
```json
[
  { "message": "Unexpected \"{\"", "position": { "start": {"offset":6,"line":1,"column":7}, "end": {"offset":7,"line":1,"column":8} } },
  { "message": "Unexpected \"}\"", "position": { "start": {"offset":14,"line":1,"column":15}, "end": {"offset":15,"line":1,"column":16} } }
]
```

The error output is independent of the others: a document with errors still
produces `text`, `html`, and `elements` (with the offending characters dropped),
alongside the diagnostics. See [Errors & conformance](#errors-and-conformance).

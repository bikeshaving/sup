---
title: Syntax tree
---

# Syntax tree

The parser arranges the token stream into a **concrete syntax tree** (CST). The
CST is faithful to the source: it preserves boundaries, errors, and positions, so
it can be used for tooling such as editors and formatters. The interpreter
(described next) consumes the same token stream directly; the CST is the
structural model the language is defined against.

## Nodes

Every node has a `type` and a `position` (`{start, end}` points). Leaf nodes
carry a `value`.

### Leaf nodes

These correspond one-to-one with tokens:

- **text** — literal text, with its `value`.
- **newline** — a line terminator, with its `value`.
- **error** — a character that was not valid in context (a stray `{` or `}`).
- **boundary** — a group delimiter (`{`, `}`, or a run of `|`). Boundaries appear
  inside inline and group nodes rather than as freestanding children.
- **tag** — a backslash tag, carrying both `value` (`"\\link"`) and `name`
  (`"link"`).

### Parent nodes

- **root** — the whole document. Its children are **line** nodes.
- **line** — one source line. Its children are text, error, newline, and **inline**
  nodes.
- **inline** — a tag together with the groups applied to it. It has a `tag` and a
  list of group **children**.
- **group** — one brace or escape group. It has an `open` boundary, a list of
  **children** (text, error, inline), and, when properly closed, a `close`
  boundary. A group opened with a `|` fence is marked `escape: true`.

```
root     → line*
line     → ( text | error | newline | inline )*
inline   → tag, group*
group    → open boundary, ( text | error | inline )*, close boundary?
```

## Example

The document `a \b{b}\n` parses to a root containing one line. The line holds the
text `"a "` and an inline node for `\b`, whose single group contains the text
`"b"`:

```
root
└─ line  "a \b{b}\n"
   ├─ text     "a "
   ├─ inline   \b
   │  └─ group { "b" }
   └─ newline  "\n"
```

Each node’s position spans exactly its source extent — for instance the `\b`
inline node starts at the backslash and ends at the closing brace.

## Well-formedness

The CST tolerates malformed input rather than failing:

- An **unclosed group** simply has no `close` boundary; its extent ends where the
  line (or input) ends.
- A stray `{` or `}` becomes an **error** node and does not open or close a group.
- An empty-name tag still produces an inline node; it just won’t match any rule
  during interpretation.

This tolerance is what lets the same machinery scan a partially written document
in an editor and still produce a usable tree.

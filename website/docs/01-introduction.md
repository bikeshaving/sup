---
title: Introduction
---

# The Sup markup language

**Sup** (a *Sim­ple mark­UP* language) is an extensible, human-friendly markup
language. It aims to be about as easy to learn as punctuation, while giving
developers a single document model from which they can produce many kinds of
output — plain text, HTML, structured element trees, JSON metadata, and more.

A Sup document is plain text. Most of what you type is literal text. Two pieces
of punctuation do the marking up:

- a **tag** begins with a backslash (`\`) and a descriptive word, like `\b` or
  `\link`;
- a **group** is delimited by braces (`{` … `}`) and supplies an argument to the
  tag in front of it.

```sup
The next word is in \b{bold}. \link{https://example.com}{This is a link.}
```

Tags that begin a line may also modify the whole line without braces, and a rule
can **collect** the lines that follow it into a block that spans many lines —
which is how `\begin` … `\end` works:

```sup
\h1 This whole line is a heading.
This line is an ordinary paragraph.

\begin blockquote
A quote that runs across
several lines.
\end
```

## How Sup is processed

The standard implementation turns a document into output in three stages:

1. **Scanning** (the *lexer*) reads the source character by character and emits a
   flat stream of **tokens**: text, tags, group boundaries, newlines, and errors.
2. **Parsing** arranges those tokens into a **concrete syntax tree** (CST) of
   lines, inline tags, and groups.
3. **Interpretation** folds the token stream through a set of **rules** to build
   one or more named **outputs** at once. The standard rules produce `text`,
   `html`, `elements` (a JSON element tree), and `errors`; the `metadata` output
   is produced by an optional extension.

Scanning and interpretation are **resumable**: they thread a small state value
from one chunk of input to the next, so a document can be processed
incrementally — a property the editor tooling relies on.

## About this specification

This document is **descriptive**: it describes the behavior of the current
reference implementation. The test fixtures under `test/fixtures/` are the
conformance suite; every example in this specification corresponds to that
observed behavior. Where the prose and the fixtures disagree, the fixtures win.

> Note: **there are no hard-coded tags or output types in Sup.** The language
> *core* is only the structure — how text, tags, groups, escape groups, and lines
> are scanned and parsed. Every tag name, every block, and every kind of output
> node is supplied by **rules**, including `\begin` and `\end` themselves. Rules
> can be extended or replaced. This specification describes the fixed core plus
> the *standard* rules that ship with the reference implementation.

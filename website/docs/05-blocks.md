---
title: Blocks
---

# Blocks

A brace group cannot span lines, so Sup marks up multi-line regions with
**blocks**. A block is opened by `\begin` and closed by `\end`:

```sup
\begin blockquote
This is a very \b{important} quote.
\h2 This is a second line.
\end
```

```html
<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>
```

The lines between `\begin` and `\end` are collected into a block that is
interpreted by the rule named on the `\begin` line. Ordinary line behavior still
applies inside a block — note the paragraph and the `\h2` heading above.

## Naming a block

The **block name** is taken from the remainder of the `\begin` line: its text, or
its first group if one is present. `\begin blockquote` opens a `blockquote`
block. The block name selects the rule that finalizes the block — for instance
the `blockquote` rule wraps its contents in `<blockquote>…</blockquote>`.

## Closing a block

`\end` closes the most recently opened block. A name may be given for readability
and matching, as in `\end document`. Blocks may nest, and inner blocks are closed
before the outer block they sit in.

## How collection works

Each block rule decides, line by line, which following lines belong to it and
when it ends. This is the block’s **collection** behavior. The base `\begin`
rule collects every line until a matching `\end`. Other block rules narrow this:
they may accept only certain child tags, or end on the first line that isn’t part
of the block.

Block rules may also declare **child rules** that are only meaningful inside them.
The list blocks below use this so that `\-` means “list item” only within a list.

## Lists

`\begin steps` and `\begin points` are blocks whose items are introduced by the
child tag `\-`. `steps` renders as an ordered list, `points` as an unordered one.

```sup
\begin steps
  \- Item \b{1}
  \- Item 2
\end
```

```html
<ol><li><p>Item <strong>1</strong></p></li><li><p>Item 2</p></li></ol>
```

A list item may span several lines; the lines are collected into a single item
until the next `\-` or the closing `\end`.

## Line revision: captions

Some line tags **revise** the line before them instead of standing alone. The
standard example is `\caption`, which attaches a caption to the preceding line
and groups the two into a `<figure>`:

```sup
\image{batman.jpg}
\caption I am the Batman
```

```html
<figure><p><img src="batman.jpg"></p><figcaption>I am the Batman</figcaption></figure>
```

When a `\caption` is *not* preceded by a revisable line, it behaves like an
ordinary paragraph.

## The document block

`\begin document` … `\end document` delimits the main body of a document. The
`document` rule marks the **end of output**, so the body is exactly what falls
between `\begin document` and its matching `\end`. This is what lets a document
carry leading information — a title, an author, tags — *before* `\begin
document` without that information appearing in the rendered body. Those leading
tags populate the [metadata](#metadata) output instead.

```sup
\title Hello
\begin document
This is the body.
\end document
```

The rendered body is just `<p>This is the body.</p>`; `\title Hello` contributes
to metadata rather than to the body.

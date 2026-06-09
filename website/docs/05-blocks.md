---
title: Collection & blocks
---

# Collection & blocks

Most markup is **local**: a span of text becomes a span of output. Sup adds one
deeply non-local feature — **collection** — and a great deal of the language is
built out of it. A tag can reach forward and absorb the lines that follow it into
a single **block**, which is then rendered as a unit. Blockquotes, lists,
captions, the document body, and metadata sections are all the same idea wearing
different tags.

Nothing here is reserved. `\begin` and `\end` are ordinary tags from the standard
library, and what makes a span of lines a block is a tag’s collecting behavior,
not any special keyword.

## Collecting lines

A collecting tag gathers the lines after it until a terminating condition is met.
The standard `\begin` gathers every following line up to a matching `\end`:

```sup
\begin blockquote
This is a very \b{important} quote.
\h2 This is a second line.
\end
```

```html
<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>
```

`\end` is simply the marker that `\begin` stops at; it carries no meaning of its
own. A name written after it (`\end document`) is allowed for readability and is
ignored. Collected lines keep their ordinary behavior — above, the first line is
a paragraph and the `\h2` line is a heading, both inside the blockquote.

## Naming the block

`\begin` takes the rest of its line as the **name** of the block, and that name
decides how the block renders: `\begin blockquote` produces
`<blockquote>…</blockquote>`. The name may be the line’s text or its first group.

A line tag can also be a block on its own. `\blockquote A quote` opens a block,
gathers nothing further, and renders as a one-line blockquote:

```sup
\blockquote This is a quote
```
```html
<blockquote><p>This is a quote</p></blockquote>
```

## Nesting

Blocks nest. When a new line could belong to more than one open block, it is
offered to the innermost block first; a block that does not claim the line closes,
and the line is offered to the block around it, and so on outward. This is what
lets a list sit inside a blockquote inside the document, each closing in turn.

## Tags scoped to a block

Some tags are meaningful only inside a particular block. Lists rely on this:
inside `\begin steps` or `\begin points`, the tag `\-` marks an item. `steps`
renders an ordered list, `points` an unordered one.

```sup
\begin steps
  \- Item \b{1}
  \- Item 2
\end
```
```html
<ol><li><p>Item <strong>1</strong></p></li><li><p>Item 2</p></li></ol>
```

An item may itself span several lines — it gathers lines until the next `\-` or
`\end`. A list written as plain lines, with no `\-`, makes each line a tight item
instead:

```sup
\begin points
  point 1
  point 2
\end
```
```html
<ul><li>point 1</li><li>point 2</li></ul>
```

## Revision

Collection reaches *forward*; **revision** reaches *back*. A revising tag attaches
itself to the line or block before it. The standard example is `\caption`, which
folds the preceding content and itself into a `<figure>`:

```sup
\image{batman.jpg}
\caption I am the Batman
```
```html
<figure><p><img src="batman.jpg"></p><figcaption>I am the Batman</figcaption></figure>
```

Because it revises whatever comes before it, `\caption` works after a paragraph, a
heading, a code block, or a whole blockquote block. With nothing revisable before
it, it behaves like an ordinary paragraph.

## The document body

`\begin document` delimits the rendered body of a document, and it ends output —
so anything written *before* `\begin document`, such as a title, an author, or a
set of tags, is gathered into the [metadata](#metadata) output instead of
appearing in the body:

```sup
\title Hello
\begin document
This is the body.
\end document
```

The body is just `<p>This is the body.</p>`; `\title Hello` and any other leading
fields go to metadata.

## Why it matters, and what it costs

Collection and revision are why a handful of tags can express blockquotes, nested
lists, figures, document bodies, and structured front-matter — without any of it
being built into the language. The cost is that a line cannot be understood on its
own: a block opened earlier may still claim it, and a tag on the next line may
revise it. The meaning of a line therefore depends on its surroundings, and an
implementation that re-processes a document after an edit must resume from the
start of the affected line rather than from the edit alone (see
[Errors & conformance](#errors-and-conformance)).

---
title: Interpretation
---

# Interpretation

Interpreting a Sup document produces **output**. A single pass yields several
outputs at once: the standard ones are a plain-`text` rendering, an `html`
rendering, and an `elements` tree, together with a list of `errors` and an
optional `metadata` object. Their formats are given in [Outputs](#outputs); this
section describes the behavior that produces them.

## Tags have no fixed meaning

The core assigns no meaning to any tag. What a tag does is defined by an
extensible set of **rules**. The rules that ship with the reference
implementation make up the [standard library](#standard-library); a host may add
to them or replace them. This section describes the behavior shared by plain text
and by tags in general; the individual standard tags are cataloged later.

> How rules are defined and combined — the extension model — is a property of an
> implementation, not of the language, and is documented separately.

## Plain text and paragraphs

Text that carries no markup passes through literally — entity-encoded where the
output requires it, as in `html`. Each non-empty line becomes a **paragraph**; an
empty line produces nothing.

```sup
poop
poop
```
```html
<p>poop</p><p>poop</p>
```

Leading and trailing whitespace is trimmed wherever content is assembled, so
`\b{ bold }` and `\b{bold}` produce the same result.

## How tags act

A tag affects the document in one of a few ways:

- an **inline** tag transforms the groups applied to it, in place — `\b{x}`
  renders `x` in bold;
- a **line** tag transforms the whole line it begins — `\h1 Hello` becomes a
  heading;
- a **collecting** tag absorbs the lines that follow it into a block — `\begin
  blockquote` … `\end`;
- a **revising** tag modifies the line before it — `\caption`.

```sup
this is \b{some} text
this is some other text
```
```html
<p>this is <strong>some</strong> text</p><p>this is some other text</p>
```

Plain text accumulates, inline tags insert their rendered groups, and each line
becomes its own paragraph unless a tag gives it another shape. The tags that do
so are listed in [Standard library](#standard-library); the collecting and
revising behaviors are described next, in [Collection & blocks](#blocks).

---
title: Standard library
---

# Standard library

This section catalogs the tags provided by the standard rules, with their `html`
output. The same rules also drive the `text` and `elements` outputs.

A tag’s role depends on where it appears. The same name can be an **inline** tag
(applied mid-line with groups), a **line** tag (modifying a whole line when it
starts the line), or a **block** name (after `\begin`). A line that starts with a
tag whose rule defines block output becomes a one-line block — that is how
`\blockquote …` works on a single line.

## Inline tags

### Emphasis

| Input | Output |
|-------|--------|
| `\b{bold}` | `<strong>bold</strong>` |
| `\i{italic}` | `<em>italic</em>` |
| `\strike{struck}` | `<strike>struck</strike>` |

```sup
a \b{b} \i{c} d
```
```html
<p>a <strong>b</strong> <em>c</em> d</p>
```

### Links and images

`\link` takes a URL and, optionally, link text. With one group the URL is used as
its own text.

```sup
Visit \link{http://google.com}{Google} to start surfing.
Or not (\link{http://google.com}).
```
```html
<p>Visit <a href="http://google.com">Google</a> to start surfing.</p><p>Or not (<a href="http://google.com">http://google.com</a>).</p>
```

`\image` takes a URL and, optionally, a description used as `alt` text:

| Input | Output |
|-------|--------|
| `\image{cat.jpg}` | `<img src="cat.jpg">` |
| `\image{cat.jpg}{A cat}` | `<img src="cat.jpg" alt="A cat">` |

### Horizontal rule

`\hr` takes no group and inserts a thematic break: `<hr>`.

### Code

Inline code can use either a brace group or an escape group; the escape form
takes its content verbatim:

```sup
aaa \code|bbb| ccc
```
```html
<p>aaa <code>bbb</code> ccc</p>
```

`\codeblock` renders a fenced block. An optional first brace group names the
language; the verbatim program goes in an escape group:

```sup
\codeblock{javascript}|||
console.log("hi");
|||
```
```html
<pre><code class="language-javascript">console.log("hi");</code></pre>
```

## Line tags

### Headings

`\h1` through `\h6` turn a line into a heading. Following lines are unaffected:

```sup
\h1 Hello
World
```
```html
<h1>Hello</h1><p>World</p>
```

### Captions

`\caption` revises the preceding line or block, wrapping the pair in a
`<figure>`. It works after a paragraph, an image, a code block, a heading, or a
blockquote:

```sup
\image{batman.jpg}
\caption I am the Batman
```
```html
<figure><p><img src="batman.jpg"></p><figcaption>I am the Batman</figcaption></figure>
```

## Blocks

`\begin <name>` … `\end` opens a block (see [Blocks](#blocks)).

### Blockquote

```sup
\begin blockquote
A quote across
multiple lines.
\end
```
```html
<blockquote><p>A quote across</p><p>multiple lines.</p></blockquote>
```

A single-line quote can start the line with `\blockquote`, which forms a one-line
blockquote block: `\blockquote This is a quote` → `<blockquote><p>This is a
quote</p></blockquote>`.

### Lists

`\begin steps` renders an ordered list and `\begin points` an unordered one.
Plain lines become tight items; the `\-` tag introduces an item that may span
multiple lines and contain paragraphs.

```sup
\begin points
  point 1
  point 2
\end
```
```html
<ul><li>point 1</li><li>point 2</li></ul>
```

```sup
\begin steps
  \- Item \b{1}
  \- Item 2
\end
```
```html
<ol><li><p>Item <strong>1</strong></p></li><li><p>Item 2</p></li></ol>
```

### Document

`\begin document` … `\end document` delimits the rendered body and ends output, so
leading metadata tags stay out of the body. See [Blocks](#blocks) and
[Metadata](#metadata).

## Summary

| Tag | Kind | Produces (html) |
|-----|------|-----------------|
| `\b` `\i` `\strike` | inline | `<strong>` `<em>` `<strike>` |
| `\link` | inline | `<a href>` |
| `\image` | inline | `<img src alt>` |
| `\hr` | inline | `<hr>` |
| `\code` | inline | `<code>` |
| `\codeblock` | inline | `<pre><code class="language-…">` |
| `\h1`…`\h6` | line | `<h1>`…`<h6>` |
| `\caption` | line (revising) | `<figure>` + `<figcaption>` |
| `\blockquote` / `\begin blockquote` | line / block | `<blockquote>` |
| `\begin steps` | block | `<ol>` with `<li>` |
| `\begin points` | block | `<ul>` with `<li>` |
| `\-` | child (in lists) | a list item |
| `\begin document` | block | the document body |

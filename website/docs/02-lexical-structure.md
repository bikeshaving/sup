---
title: Lexical structure
---

# Lexical structure

The lexer reads a document as a sequence of characters and produces a flat stream
of **tokens**. Processing is *line-oriented*: brace groups never cross a line
boundary, and the only constructs that span multiple lines are escape groups and
`\begin` … `\end` blocks (the latter being a parsing/interpretation construct,
not a lexical one).

## Significant characters

Only five characters are special to the lexer. Every other character is ordinary
**text**.

| Character | Role |
|-----------|------|
| `\` | begins a **tag** |
| `{` | opens a brace **group** (only in tag context) |
| `}` | closes a brace **group** |
| `\|` | opens or closes an **escape group** |
| newline | ends the current line (`\n`, `\r`, or `\r\n`) |

## Text

Any run of characters that contains none of the significant characters is a
single **text** token. Text carries its literal value; the interpreter is
responsible for any escaping needed by a particular output (for example, HTML
entity-encoding).

## Tags

A **tag** is a backslash followed by a **name**: the maximal run of characters
that are not whitespace, `\`, `{`, `}`, or `|`.

```
name      ::= ( any character except whitespace, "\", "{", "}", "|" )+
tag       ::= "\" name?
```

Examples: `\b`, `\i`, `\h1`, `\link`, `\-`, `\begin`. A tag token’s value
includes the backslash (`"\\link"`); its name does not (`"link"`).

If a backslash is **not** followed by any name character — for instance `\\`,
`\{`, `\|`, or a backslash before a space — the result is a tag with an **empty
name**. An empty-name tag matches no rule and contributes nothing to output.

> There is no single-character backslash escape in Sup. Writing `\{` does not
> produce a literal brace. To include literal significant characters, or any
> verbatim text, use an **escape group** (below).

## Brace groups

Immediately after a tag (or after a preceding group belonging to the same tag), a
`{` opens a **brace group**, and a matching `}` closes it. The lexer emits these
braces as **boundary** tokens. A tag may be followed by any number of groups:

```sup
\link{https://example.com}{Example}
```

Brace groups may contain text and may nest further tags and groups:

```sup
\b{bold and \i{italic}}
```

Outside of tag context a brace is not a group delimiter:

- a `{` that does not follow a tag is an **error** token;
- a `}` that does not close an open group is an **error** token.

```sup
Hello { world }!      →  the braces are errors and are dropped from output
```

A brace group cannot cross a newline. If a `{` is left unclosed when the line
ends, the group is abandoned: its contents become ordinary text on the line, and
a later `}` (on this or a following line) is an error.

## Escape groups

After a tag, a run of one or more `|` characters opens an **escape group**. That
run is the group’s **fence**. Everything after the fence is taken **verbatim** —
significant characters lose their meaning — until a run of `|` at least as long
as the fence is encountered, which closes the group. The entire closing run is
consumed as a single boundary.

```
fence     ::= "|"+
escape    ::= tag fence verbatim-text fence
```

Escape groups are how Sup represents code and literal text, and they **may span
multiple lines**:

```sup
\code|abc
def|
```

Choosing a longer fence lets the verbatim text contain pipe characters:

```sup
\codeblock{javascript}|||
const pipe = a || b;
|||
```

Here the first group `{javascript}` is an ordinary brace group (used by
`\codeblock` as the language), and the `|||` … `|||` is the escape group holding
the verbatim program.

## Newlines

A newline (`\n`, `\r`, or `\r\n`) is emitted as a single **newline** token and
ends the current line. At a newline the lexer discards any open brace-group
nesting, so an unterminated group on one line cannot affect the next. An open
**escape** group is the exception: it carries across the newline, because escape
groups are explicitly multi-line.

## Token kinds

The lexer emits exactly these token kinds:

| Kind | Examples | Meaning |
|------|----------|---------|
| `text` | `hello`, `def\nghi` | literal text (verbatim inside an escape group) |
| `tag` | `\b`, `\link`, `\` | a tag and its name |
| `boundary` | `{`, `}`, `\|`, `\|\|\|` | a group delimiter |
| `newline` | `\n` | end of a line |
| `error` | stray `{` or `}` | a character that is not valid in context |

Every token records its source **position** as start/end points, where a point
is an `offset` (0-based), a `line` (1-based), and a `column` (1-based). See
[Syntax tree](#syntax-tree).

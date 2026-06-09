---
title: Metadata
---

# Metadata

`metadata` is an optional output, contributed by the metadata extension, that
collects structured front-matter from the tags a document places **before**
`\begin document`. Because `\begin document` ends the body output (see
[Blocks](#blocks)), these leading tags do not appear in the rendered body; they
populate `metadata` instead.

The metadata extension is configured with a set of field rules. Each field is a
tag whose **data type** is one of:

- a **scalar** (the default) — a single trimmed string;
- an **object** — a `\begin` block whose child fields become its keys;
- an **array** — a `\begin` block whose lines (or repeated child fields) become
  its items.

```sup
\title Sup with Metadata
\begin author
  \name Brian Kim
  \email brian@example.com
\end
\begin description
  This is a description.
  This description has multiple lines.
\end
\begin tags
  metadata
  frontmatter
  revolutionary
\end
\begin document
The body of the document.
\end document
```
```json
{
  "title": "Sup with Metadata",
  "author": { "name": "Brian Kim", "email": "brian@example.com" },
  "description": "This is a description.\nThis description has multiple lines.",
  "tags": ["metadata", "frontmatter", "revolutionary"]
}
```

An array of objects is expressed by repeating the child fields; each time a key
that has already been seen recurs, a new item begins:

```sup
\begin images
  \name Lincoln
  \url http://example.com/lincoln.jpg
  \name Civil War
  \url http://example.com/civil-war.jpg
\end
```
```json
{
  "images": [
    { "name": "Lincoln", "url": "http://example.com/lincoln.jpg" },
    { "name": "Civil War", "url": "http://example.com/civil-war.jpg" }
  ]
}
```

Scalar string fields are trimmed; object and array fields are assembled from their
child fields and lines as shown above.

> Implementation status: metadata is produced by the same machinery as the other
> outputs — it is an ordinary output whose values come from the same tags and
> blocks, distinguished only by each field’s data type. The
> `test/fixtures/metadata/` fixtures are the conformance target for this output.

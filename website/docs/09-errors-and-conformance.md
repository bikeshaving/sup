---
title: Errors & conformance
---

# Errors & conformance

## Error conditions

Sup never aborts on malformed input. Instead, the offending construct is dropped
from the rendered outputs and recorded in the `errors` output as a diagnostic
with a source position. The standard conditions are:

| Condition | Example | Diagnostic |
|-----------|---------|------------|
| Brace outside tag context | `Hello {world}` | `Unexpected "{"` / `Unexpected "}"` |
| Unmatched closing brace | `a } b` | `Unexpected "}"` |
| Unknown tag | `\nope{x}` | `Unknown tag "nope"` |
| Misplaced line tag | a `\h1` not at the start of a line | `"h1" cannot appear here` |

An unclosed brace group is not itself an error: the group is abandoned at the end
of the line and its contents are treated as text (see
[Lexical structure](#lexical-structure)). A document may contain errors and still
produce complete `text`, `html`, and `elements` outputs.

## Incremental processing

Both scanning and interpretation are **resumable**. Each carries a small state
value that can be captured at a line boundary and used to continue from that
point, so a document can be processed one chunk at a time and re-processing after
an edit can start from the changed line rather than the top. The reference
implementation tests this directly: for any split point, scanning (or
interpreting) the two halves and concatenating the results equals scanning (or
interpreting) the whole.

The only state that crosses a line boundary is the active escape-group fence;
brace nesting never does. This keeps the resumable state small and is what makes
line-anchored incremental processing practical.

## Conformance suite

The fixtures under `test/fixtures/` are the conformance suite. Each fixture is a
directory containing an `input.sup` and the expected output for each stage:

| File | Stage | Checks |
|------|-------|--------|
| `tokens.json` | lexer | the token stream |
| `cst.json` | parser | the concrete syntax tree |
| `text.txt` | interpreter | the `text` output |
| `html.html` | interpreter | the `html` output |
| `elements.json` | interpreter | the `elements` output |
| `errors.json` | interpreter | the `errors` output |
| `metadata.json` | interpreter | the `metadata` output |

An implementation conforms to this specification if, for every fixture, it
reproduces each expected output exactly, and if its scanning and interpretation
satisfy the incremental property above.

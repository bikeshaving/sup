# Rule-system redesign — design note (M3)

Working notes for the M3 clean-slate redesign of the rule/tag/block system and
the incremental scanner/interpreter. The [specification](spec.bs) is the contract;
this note records the *decisions* the redesign implements, especially where they
change current behavior (each is flagged in the spec with an Issue box).

## Decisions

### D1 — Escapes and stray significant characters

**Problem.** Today, escaping is incoherent: the `escapeRules` in `elements.ts` /
`html.ts` intend `\\ \{ \} \|` (and `\`+space, `\`+newline) to emit literal
characters, but the lexer never produces the tags they target (its `name` rule
excludes exactly those characters), so they're dead. Meanwhile stray significant
characters are *dropped* from output (`price is {50}` → `price is 50`), losing the
author's text.

**Decision.**

1. **Stray significant characters render literally.** A `{`, `}`, or `|` that is
   not in *construct position* (see below) stands for itself: it is rendered in
   every output (HTML-escaped where needed) and recorded as a **non-fatal
   diagnostic** in `errors`. No more silent dropping.
2. **Escapes are lexical and uniform.** A backslash before a significant character
   (`\ { } |`) emits that one character as a **text token** — handled once in the
   scanner, identical across all outputs, with no per-output rule and no
   diagnostic. The dead `escapeRules` for `{ } | \` are removed.
3. **Escapes are only needed in construct position** — where a significant
   character would otherwise begin a construct: `{` right after a tag/group, `}`
   while a group is open, `|` right after a tag, and `\` anywhere. Examples:
   `\foo\{` (literal `{` after a tag), `\b{a\}b}` (literal `}` in a group), `\\`
   (literal backslash). Elsewhere the character is already literal, so escaping is
   redundant, not required.
4. **`\`+space and `\`+newline are a separate concern** — whitespace semantics (a
   space that survives trimming; a hard line break), not literal-character escapes.
   They are *not* bundled with the escapes above and are decided on their own
   merits (the hard break is the one case that legitimately renders differently per
   output, so it stays a real element/tag if kept).

**Rationale.** Literal-character escaping is inherently lexical — the answer is the
same in every output — so it belongs in the scanner, not in per-output rules (the
missing `text` rule for escapes was the tell). Rendering stray specials literally
matches author intent and avoids data loss; escaping then has a narrow, explicit
job: force-literal a significant character that lands in construct position.

**Affected fixtures.** `errors/unexpected-brace` and any fixture exercising stray
`{ } |` change (characters now appear in `text`/`html`/`elements`); new fixtures
cover `\foo\{`, `\b{a\}b}`, `\\`.

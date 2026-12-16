# Changelog

All notable changes to `@b9g/sup` are documented here. This project adheres to
[Semantic Versioning](https://semver.org).

## 0.2.0 - 2026-12-04

### Fixed

- **Sup no longer silently drops text.** Characters between a tag and its group
  were absorbed into the brace token and lost from every output, so
  `\b some {x}` rendered as `x` — the word `some` vanished with no diagnostic.
  The same happened before a pipe group (`\b some |x|`). Text between a tag and
  a group now ends the tag's groups and stays as ordinary text, and the orphaned
  delimiters report non-fatal diagnostics.

- **Two tags inside one group no longer break it.** In `\b{\i{x} and \i{y}}`
  the outer closing brace was read as a stray `}`: it rendered literally and
  reported a diagnostic. Any number of tags may now sit inside a group.

### Added

- `raw` on a group: `g[0].raw` is true when the group was written between
  pipes and false between braces, so one rule can treat the two differently.
- `md`, an opt-in Markdown output in `@b9g/sup/rules`:
  `new Interpreter([...base, md])` adds `result.md`. It is not part of `base`.
- The `sup` command takes `--output html|md|text|elements|metadata` (default
  `html`). `README.md` is now `README.sup` rendered as Markdown, not HTML.
- `separator` on a block rule: each line of the block is split into cells at
  that character, and the `line` slot receives them as `g[0]`, `g[1]`, …. A
  cell is a group, so it holds inline markup, and a separator inside a tag's
  group stays with the tag. This makes CSV-like data blocks a few lines of
  rule code.
- Lexical escapes: a backslash before a significant character (`\`, `{`, `}`,
  `|`) emits that character as literal text.
- Stray `{`, `}`, `|` outside construct position now render literally while
  still reporting a non-fatal diagnostic, instead of being dropped.
- Non-destructive, serializable incremental interpretation: resuming from a
  per-line state snapshot never mutates it, so a host can reuse snapshots.
- `base` (from `@b9g/sup/rules`) — the base rules as a single array of rule
  extensions: a starting set you can extend, trim, or replace.

### Changed

- **Stray braces pair.** A stray `{` is matched by the next `}` at its depth,
  which no longer closes the group around them: `\b{x {y} z}` used to make
  `x {y` bold and leave ` z}` outside, and now the bold runs to the last brace.
  Both braces are still reported.
- **A tag's name is a word or one symbol.** A word is a run of letters and
  digits in any script; a symbol is any other single character. A name used to
  run to the next whitespace, so the tag in `see \TeX.` was `TeX.` and
  `\alpha+\beta` was one tag called `alpha+`. Hyphens, underscores and
  punctuation now end a name. Combining marks stay with the character before
  them.
- **A group must touch its tag.** Whitespace no longer joins them: write
  `\link{url}{text}`, not `\link {url} {text}`. With whitespace allowed, a brace
  or pipe later in a sentence attached to an earlier tag — `\b{x} | y | z`
  rendered as a bold `y`, and `x` was lost.
- The guide and the rule-system reference are now written in Sup
  (`docs/guide.sup`, `docs/rule-system.sup`) and rendered by the website.
- Consolidated the library into two modules: `@b9g/sup` (the word-free engine
  and the `defineRule`/`defineOutput` API) and `@b9g/sup/rules` (the base
  rules: `block`, `errors`, `html`, `elements`, `metadata`).
- Renamed the list tags `points`/`steps` to `ul`/`ol`.
- Zero runtime dependencies (dropped `lodash`).
- Node 20 or later is required.
- The package is flat: modules are at its root (`index.js`, `rules.js`), so a
  CDN URL like `cdn.jsdelivr.net/npm/@b9g/sup/index.js` works. Imports of
  `@b9g/sup` and `@b9g/sup/rules` are unchanged.
- The internals of `Lexer` and `Interpreter` that were `protected` are no
  longer reachable from a subclass.
- Package scope renamed `@brainkim/sup` → `@b9g/sup`.
- Built with `@b9g/libuild`; ships dual ESM/CJS with type declarations.

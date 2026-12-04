# Changelog

All notable changes to `@b9g/sup` are documented here. This project adheres to
[Semantic Versioning](https://semver.org).

## Unreleased

### Fixed

- **Sup no longer silently drops text.** Characters between a tag and its group
  were absorbed into the brace token and lost from every output, so
  `\b some {x}` rendered as `x` — the word `some` vanished with no diagnostic.
  Only whitespace may now sit between a tag and its group (`\link {url} {text}`
  still works); anything else ends the tag's groups and stays as ordinary text,
  and the orphaned braces report non-fatal diagnostics.

### Added

- Lexical escapes: a backslash before a significant character (`\`, `{`, `}`,
  `|`) emits that character as literal text.
- Stray `{`, `}`, `|` outside construct position now render literally while
  still reporting a non-fatal diagnostic, instead of being dropped.
- Non-destructive, serializable incremental interpretation: resuming from a
  per-line state snapshot never mutates it, so a host can reuse snapshots.
- `base` (from `@b9g/sup/rules`) — the base rules as a single array of rule
  extensions: a starting set you can extend, trim, or replace.

### Changed

- Consolidated the library into two modules: `@b9g/sup` (the word-free engine
  and the `defineRule`/`defineOutput` API) and `@b9g/sup/rules` (the base
  rules: `structure`, `errors`, `html`, `elements`, `metadata`).
- Renamed the list tags `points`/`steps` to `ul`/`ol`.
- Zero runtime dependencies (dropped `lodash`).
- Package scope renamed `@brainkim/sup` → `@b9g/sup`.
- Built with `@b9g/libuild`; ships dual ESM/CJS with type declarations.

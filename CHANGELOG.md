# Changelog

All notable changes to `@b9g/sup` are documented here. This project adheres to
[Semantic Versioning](https://semver.org).

## Unreleased

### Added

- Lexical escapes: a backslash before a significant character (`\`, `{`, `}`,
  `|`) emits that character as literal text.
- Stray `{`, `}`, `|` outside construct position now render literally while
  still reporting a non-fatal diagnostic, instead of being dropped.
- Non-destructive, serializable incremental interpretation: resuming from a
  per-line state snapshot never mutates it, so a host can reuse snapshots.
- `standard` — the standard library as a single array of rule extensions.

### Changed

- Consolidated the library into two modules: `@b9g/sup` (the word-free engine
  and the `defineRule`/`defineOutput` API) and `@b9g/sup/standard` (the standard
  library: `base`, `errors`, `html`, `elements`, `metadata`).
- Renamed the list tags `points`/`steps` to `ul`/`ol`.
- Zero runtime dependencies (dropped `lodash`).
- Package scope renamed `@brainkim/sup` → `@b9g/sup`.
- Built with `@b9g/libuild`; ships dual ESM/CJS with type declarations.

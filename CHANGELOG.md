# Changelog

All notable changes to `@b9g/sup` are documented here. This project adheres to
[Semantic Versioning](https://semver.org).

## Unreleased

### Fixed

- `sup --help` and `sup -h` print the usage. Before, `--help` was read as a
  filename and crashed.
- An unknown option, more than one file, or a file that cannot be read is
  reported with the usage, not as a stack trace or silently ignored.

## 0.2.1 - 2027-01-01

### Changed

- The `line` slot of a tag that leads a line gets the tag's groups as `g[0]`,
  `g[1]`, …, and `g.body` is the rest of the line. Before, `g.length` was 0 and
  `g.body` held the whole line, including what the tag's `inline` slot rendered.
  A rule that rendered its groups in `inline` and passed them through with
  `line: (g) => g.body.html` should render them in `line` instead.
- A list item that is a single paragraph is tight: `<li>one</li>`, not
  `<li><p>one</p></li>`. In `elements`, its `__item__` holds the content with no
  `__line__` around it. An item that holds more is unchanged.
- A `\section` heading is an `<h2>` and a `\subsection` heading an `<h3>`, one
  level lower than before, in `html`, `elements` and `md`. `<h1>` is left for the
  document's title.

### Fixed

- `dataType` is part of the `PartialRule` type, so a rule list with metadata
  fields type-checks without a cast.
- The types of `@b9g/sup/rules` resolve under `moduleResolution: "nodenext"`.

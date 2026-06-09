# Sup website

The specification and (eventually) playground site for the Sup markup language,
built with [Crank.js](https://crank.js.org) + [Shovel](https://shovel.js.org) on
Bun. This is a **separate package** from the root Sup library so the library's
Node/npm toolchain stays independent of the site's Bun toolchain.

## Develop

```sh
bun install
bun run develop   # http://localhost:7777
```

## Build

```sh
bun run build     # → dist/
bun run start     # serve the production build
```

## Structure

- `docs/` — the specification, one markdown file per section (front-matter
  `title:` + a leading `#` heading). Sections are ordered by filename prefix.
- `src/server.tsx` — the Shovel server: collects `docs/` via `self.directories`,
  renders each section with `marked`, and serves a single-page spec.
- `src/components.tsx` — the page shell (sidebar nav + content) and styles.
- `shovel.json` — declares the `docs` directory for `self.directories`.

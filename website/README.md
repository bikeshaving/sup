# Sup website

The specification and (eventually) playground site for the Sup markup language,
built with [Crank.js](https://crank.js.org) + [Shovel](https://shovel.js.org) on
Bun. This is a **separate package** from the root Sup library so the library's
Node/npm toolchain stays independent of the site's Bun toolchain.

## Prerequisites

The `/spec/` route builds the specification with [Bikeshed](https://speced.github.io/bikeshed/),
mirroring crank.js.org. Install it once:

```sh
pipx install bikeshed && bikeshed update
```

## Develop

```sh
bun install
bun run develop      # http://localhost:7777  → redirects to /spec/
```

## Build

```sh
bun run build        # → dist/
bun run start        # serve the production build
```

## Structure

- `src/server.tsx` — the Shovel server. `/spec/` runs `bikeshed` on
  `../../docs/spec.bs` on each request and serves the generated HTML; `/`
  redirects to it.
- The specification source is `docs/spec.bs` at the **repo root** (not here), so
  it lives alongside the library it documents.

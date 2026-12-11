# Sup website

The landing page, playground, and specification site for the Sup markup language,
built with [Crank.js](https://crank.js.org) + [Shovel](https://shovel.js.org) on
Bun. It is its own package, with its own dependencies and lockfile, and is
published as a static site.

## Prerequisites

The `/spec/` route builds the specification with [Bikeshed](https://speced.github.io/bikeshed/),
mirroring crank.js.org. Install it once:

```sh
pipx install bikeshed && bikeshed update
```

## Develop

```sh
bun install
bun run develop      # http://localhost:7777
```

## Build

```sh
bun run static       # → dist/public
bun run check-links  # every internal link resolves to a file that was built
```

## Structure

- `src/server.tsx` — the Shovel server and its three routes: `/` (landing
  page), `/play/` (playground), and `/spec/` (the specification, built from
  `docs/spec.bs` at build time and bundled as an asset).
- `src/layout.tsx` — the shared page chrome and all CSS.
- `src/crank.tsx` — the Crank integration: `toCrank` and `<Sup>` turn Sup's
  `elements` output into Crank elements, so a tag can render as a component.
- `src/docs.tsx` — the vocabulary the site's content is written in: rules for
  tables, comma-separated data blocks, callouts, and live examples, the components they render through, and
  the pages themselves. A page's title, description, outline, and body all come
  from one parse of its `.sup` source.
- `src/example-live.tsx` and `src/docs-client.tsx` — in the browser, each
  `\example` becomes an editable sample whose result follows as you type.
- `src/home.sup.txt` — the landing page, hero included, written in Sup.
  `src/site.sup.txt` holds what every page shares: the default description,
  the header's tagline and navigation, and the footer. The guide and the
  rule-system reference are `../docs/guide.sup` and `../docs/rule-system.sup`.
- `src/playground.tsx` — the DOM-free half of the playground: the rules
  compiler, the highlighter, and the output panels. `src/editor.tsx` is the
  client-only editor, built on `@b9g/revise`; `src/client.tsx` mounts it.
- `src/playground-rules.js.txt` — the playground's own rules and components,
  as JavaScript source. It is the starting text of the editable **rules** tab,
  and the same source is compiled for the server render and the site's pages.
- `src/generated/` — copies of `../src/rules.ts` (shown on the playground's
  **base rules** tab) and of the two docs, made by `npm run content` so the
  bundler can inline them as text. Not checked in; re-run it after editing a
  doc while the dev server is running.
- The specification source is `docs/spec.bs` at the **repo root** (not here), so
  it lives alongside the library it documents.

The site imports `@b9g/sup` from `../dist`, so build the library first
(`bun run build` in the repo root, then `bun install --force` here, since Bun
copies a `file:` dependency when it installs).

On a production build the server renders its own routes and writes them to
`dist/public` (see `generateStaticSite` in `src/server.tsx`), so the deployed
site is the one you were just looking at. `.github/workflows/website.yml`
publishes that directory.

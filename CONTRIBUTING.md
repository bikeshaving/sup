# Contributing

```sh
bun install
bun run build       # libuild -> dist/
bun run test        # node + bun
bun run typecheck
bun run lint -- --fix
bun run readme      # README.sup -> README.md
```

- libuild owns builds, tests, and publishing. `tsconfig.json` is for
  `tsc --noEmit` and editors only.
- `README.md` is generated from `README.sup`. Edit the `.sup` file and run
  `bun run readme`; CI fails when the two disagree.
- The tests are golden files under `test/fixtures`: each directory holds an
  `input.sup` and the outputs it should produce. A fixture with an output file
  missing has it written on the next run, so read the new file before
  committing it.
- The suite runs on Node as well as Bun, since the package is published for
  both.
- The website in `website/` is its own package. It installs the library from
  `../dist`, so build first. See `website/README.md`.
- `docs/spec.bs` is the specification, written for
  [Bikeshed](https://speced.github.io/bikeshed/). The guide and the
  rule-system reference are `docs/guide.sup` and `docs/rule-system.sup`.

## Releasing

1. Set the version in `package.json` and date its section in `CHANGELOG.md`.
2. Publish a GitHub Release tagged `v<version>`. The Release workflow tests,
   builds, and stages the package on npm.
3. Run `npm stage approve` to make it live.

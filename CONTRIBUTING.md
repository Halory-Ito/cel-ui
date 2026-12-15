# Contributing to cel-ui

Use Node.js 24, pnpm 10.32.1, npm and tar. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Make component changes in `packages/cel-ui/src`. Keep registration in separate entry points. Preserve keyboard and form behavior, reduced motion and the zero runtime dependency budget. Add an example to the Playground and a regression test for observable changes.

The CLI registry is generated from the library. Run `pnpm build:registry` to refresh it locally. Keep generated files out of commits.

Before opening a PR, run `pnpm format` and `pnpm verify`. Include a changeset with `pnpm changeset` for changes that affect consumers. Describe the interaction, relevant accessibility behavior and test results in your PR.

## Releases

The two packages share a release version. Run `pnpm version-packages`, review the changelogs, and merge the version update into main. Run the Release workflow on main with the matching version. Configure npm trusted publishing for both packages with repository Halory-Ito/cel-ui and workflow release.yml before using this workflow. Initial publication requires an authorized npm account.

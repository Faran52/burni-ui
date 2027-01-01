# Contributing

## Layout

```
packages/tokens/       @burni-ui/tokens: the values, as data and as CSS
packages/ui/           @burni-ui/design: no framework
  assets/svgs/           icon sources
  scripts/               writes the icon registry and src/styles.ts
  src/components/        one <Name>.stylex.ts for each component
packages/ui-react/     @burni-ui/react
  src/components/
    internal/            shared parts, never exported
    <role>/<name>/       one folder and one entry file for each component
apps/storybook/        every state of every component, and the browser tests
apps/website/          the documentation site
apps/installed/        a small app that CI builds on the packed packages
e2e/                   the built website in Chromium, Firefox and WebKit
```

The roles are `general`, `layout`, `navigation`, `inputs`, `data-display`, `feedback` and `overlays`,
as on the website and in Storybook.

A component folder holds its entry file, its unit test, `partials/` for what else it renders,
`utils/<category>Utils.ts` for its helpers and `constants.ts`. Types live in the entry file.

Generated files say so on their first line. Edit their source.

## Add a component

1. If Zag has a machine for it, the machine owns the behaviour. Read its docs first.
2. Write the styles in `packages/ui/src/components/<role>/<name>/<Name>.stylex.ts`.
3. Write the markup in `packages/ui-react`, and give every element its class through `part`.
4. Export the component and its types from the role's `index.ts`. Every exported name is a promise.
5. Add a unit test, a story, a browser test for how it looks, and an example on the website.

## Rules worth knowing

- **It is right before any script runs.** CSS owns every resting state, and JavaScript only animates
  between them.
- **Every popup goes through a portal.** A surface with a `backdrop-filter` traps what is inside it,
  at any `z-index`.
- **A component resets its own element.** It cannot rely on a reset in the page.
- **StyleX drops `background`, `border` and `animation` without an error.** Write the longhands. The
  linter refuses the shorthands.
- **Colour never carries a meaning alone.** Words or an icon say it too.

## Checks

```sh
pnpm check      # build, lint, types and every test with coverage
pnpm lint:fix
pnpm vitest run --project unit
pnpm vitest run --project browser <path>
```

The browser tests need `pnpm exec playwright install chromium` once. They fail on any axe violation,
and coverage has to stay at 100%. Every push runs all of it on GitHub, split over several machines.

Two workflows are started by hand from the Actions tab. `e2e` opens the built website in every engine and
also runs on the first of the month. `audit` breaks the code on purpose and lists what no test notices.

A test counts only once you have seen it fail: break the code it covers and watch it go red.

## Release

The three packages carry one version, and `@burni-ui/react` depends on that exact version of the others.

1. Set the version in all three `package.json` files, and write what changed in `CHANGELOG.md`.
2. Push, and wait for every check on GitHub to pass.
3. `pnpm build`, then `pnpm -r publish --dry-run` and read what each package would hold.
4. Push that commit as a branch named after the version: `git push origin main:refs/heads/v<version>`.
   `release.yml` waits for the checks, publishes the packages in the order they depend on each other,
   tags the commit, writes the GitHub release from `CHANGELOG.md` and deletes the branch.
5. npm validates each package before it is public, which can take a few minutes after the workflow ends.

If a release stops halfway, rerun the workflow: packages already on npm are skipped.

# burni-ui

A design system in three packages: `@burni-ui/tokens` (values and CSS custom properties),
`@burni-ui/design` (framework-free: compiled StyleX styles, icons, motion, types) and
`@burni-ui/react` (markup and Zag machines over it). `apps/storybook` is the specimen.
Open work, rulings and recipes are in this repo's own ledger: `led -p burni-ui`.

## Commands

- `pnpm check`: build, lint, lint:css, typecheck, test:coverage (both Vitest projects). CI runs
  it on every push. A commit waits only for the staged files' lint, the build and the types. The browser project fails on every axe violation, by the user's
  choice: do not relax it, skip stories or loosen axe without asking.
- The mutation audit and e2e run only in CI: `gh workflow run audit` (`-f files="<globs>"` for new code) and
  `gh workflow run e2e`. Every miss is a missing test or code to improve; there are no exceptions.
- `pnpm lint:fix`, never plain lint while working.
- `pnpm vitest run --project unit|browser [path]`. The browser project needs
  `pnpm exec playwright install chromium` once.
- `pnpm --filter @burni-ui/<pkg> build`. Storybook reads `@burni-ui/react` from `dist`, so
  build before looking at a component change there.
- `cd apps/storybook && pnpm dev` serves http://localhost:6006.

## Layout

- `packages/ui/src/components/<role>/<name>/<Name>.stylex.ts`: one style module per component.
  `packages/ui/src/styles.ts` is generated from this layout by `scripts/buildStyles.ts`.
- `packages/ui-react/src/components/<role>/<name>/`: one entry point per folder, `partials/*.tsx`,
  `utils/<category>Utils.ts`, `constants.ts`. `internal/` holds shared parts that are never exported.
- The roles are `general`, `layout`, `navigation`, `inputs`, `data-display`, `feedback` and
  `overlays`: what a component is for, never what it is built from. The website's catalog and
  Storybook's titles use the same seven, so a component sits in the same place in all of them.
- Generated files say so on line 1. Edit their source.

## How to work here

1. **Read the docs before designing, not after a guess fails.** Zag: `zagjs.com/llms-react.txt`
   (the machine source in `node_modules/.pnpm/@zag-js+<pkg>@*/…/dist/*.mjs` settles the rest).
   StyleX: `stylexjs.com/llms-full.txt`. Storybook: `storybook.js.org/llms-full.txt`. Vitest:
   `vitest.dev/llms-full.txt`. Motion: `motion.dev/llms.txt`. MDN for CSS and DOM, with its
   Baseline line. A claim about a library needs a quote or a compiled artefact;
   what the docs do not list is unsupported until the compiled output shows it.
2. **Zag and StyleX first.** If `@zag-js/<name>` exists, it owns the behaviour. Build something
   custom only where Zag or StyleX cannot, and give the reason in the commit message.
3. **No workarounds.** Fix the layer that owns the behaviour with the API that owns it. A fix that
   needs a cast into an undeclared internal is the wrong fix. If a fix needs a second fix in a
   sibling component, or the user asks whether it is a workaround, stop and re-read the owning
   library's docs before defending it.
4. **Measure, do not read back.** UI and motion are verified in a real browser: see the
   `measure-motion` skill. A style change is confirmed in `dist/styles.css`.
5. **Raise surface decisions.** Adding or removing a token, a prop or a dependency is the user's
   call: give the facts and a recommendation, then ask. Before
   proposing a dependency, check its peer ranges against the repo's pins
   (`npm view <pkg> peerDependencies`).
6. **Visual work is reviewed in one pass, not per item.** For anything the user judges by looking
   (look, motion, feel), build and measure it, test and commit it, and add it to the
   ledger as a `REVIEW` row: what changed, which stories show it, what was measured. Do not stop for a
   look per item; the user reviews every component in one go once the queue is fixed.
7. **A check you have not seen fail is not a check.** Before trusting any new test, probe, lint
   rule, a11y run or harness, feed it a known failure and watch it go red.

## Code

- `part(name, ...styles)` is the only way a class reaches the DOM. Query parts by `data-part`.
- `es-toolkit` core entry only; `es-toolkit/compat` is banned. Not `isNil` (the kit keeps `null`,
  a caller's empty value, apart from `undefined`, a prop nobody passed) and not `clamp` for a
  one-sided bound.
- No `any`, no casts, no inline object types, and no lint rule turned off to allow one. Derive a
  loose type from the library, e.g. `NonNullable<Parameters<typeof mergeProps>[0]>`.
- `dataAttr`/`ariaAttr` follow Zag: a data attribute is present and empty, an aria one is `"true"`.
- Full width is the boolean `fill`, one name across the kit; the default sizes to content.
- Two tone axes only: `Tone` (`neutral | info | success | warn | error`) and `Intent`
  (`default | destructive`). Map a library's vocabulary at the boundary.
- Every form control goes through `useField`: a hint is `aria-describedby`, an error is
  `aria-errormessage`, and passing an error is what makes the field invalid.

## Comments

None by default. One line, only for a fact the code cannot state; a block comment is a defect.
Keep a comment only if it says what the identifiers do not, would prevent a wrong edit, gives the
reason rather than the behaviour, and is still true. A pure refactor adds none. Before finishing,
count what the diff added: `git diff -U0 | grep -cE '^\+\s*(//|/\*|\*)'`. No em dashes.

## Git

- One commit per piece of work; the tree is clean before the next item starts.
- Never `git stash`, `git reset`, `--amend`, `--no-verify`, `git add -A` or `git add .`.
- Write the message to a file. Stage with `git -C <folder> add <paths>`, then commit in a call of its own:
  `git -C <folder> commit -F <file>`.
- No `Co-Authored-By` or tool-attribution trailers.
- Shipping a queue item end to end: see the `ship-item` skill.

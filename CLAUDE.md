# LintelJS UI

The design system from `ai-manager`, published as `@linteljs/ui` (framework-free: compiled styles,
icons, springs, types) and `@linteljs/ui-react` (markup and Zag machines over it). The full plan is
`~/Desktop/linteljs-ui-plan.md`; the queue is the Notion page "LintelJS UI".

## Read the documentation before editing, not after a guess fails

- **Zag** — `zagjs.com`, and the `.mdx` sources at
  `raw.githubusercontent.com/chakra-ui/zag/main/website/data/{guides,components}/<name>.mdx`.
  The machine source under `node_modules/.pnpm/@zag-js+<pkg>@<v>/…/dist/*.mjs` is the real contract
  and settles anything the docs leave open.
- **StyleX** — `stylexjs.com/docs/llm-resources` states the whole rule set on one page.
- **Motion** — `motion.dev/docs`.
- **MDN** for anything CSS or DOM, and the spec it links when the behaviour is subtle.

A claim about what a library or the platform does needs a quote or a compiled artefact behind it.
Every constraint asserted from memory in this project so far has turned out to be wrong.

## No workarounds

Fix the layer that owns the behaviour, with the API that owns it. A nudge that makes a symptom go
away in the layer you happen to be looking at is not a fix: it moves the bug. If the fix needs a
cast into an undeclared internal, it is the wrong fix.

## es-toolkit, and never `es-toolkit/compat`

Reach for `es-toolkit` before hand-writing a loop, a second pass over a list, or anything a named
function already describes: `partition`, `maxBy`, `range`, `throttle`, `last`, `sortBy`,
`invariant`. It is in the dependency budget, so this spends a slot that already exists.

**Import from `es-toolkit`. `es-toolkit/compat` is banned, and `eslint.config.ts` enforces it.**
Compat exists to lift a lodash codebase across without rewriting call sites, and it is larger and
slower for reproducing lodash's coercions. The docs are explicit: "If your project does not
already use Lodash, please use `es-toolkit` instead." This repo has never had lodash.

Two places it does not go, both semantic rather than stylistic:

- `isNil` collapses `null` and `undefined`, which this kit keeps apart. `undefined` is a prop
  nobody passed, `null` is an empty value a caller chose. Keep the explicit comparison.
- A one-sided bound stays `Math.max` or `Math.min`. `clamp` takes two, and inventing an `Infinity`
  for the other end is worse than the line it replaces.

## Verify by measurement, not by reading the source back

- StyleX silently drops some properties, so confirm a style change by grepping `dist/styles.css`.
- Confirm an animation with `element.getAnimations()` and per-frame sampling, never an off-frame
  `setTimeout` grid.
- Some generated files say so on line 1. Edit the source they are generated from.

## House rules

- Run `pnpm check` before declaring implementation work complete. It currently stops at
  `test:coverage` because the repo has no tests; everything before it must pass.
- Run `pnpm lint:fix`, not lint without fixes.
- Never use `git stash`, `git reset`, `--no-verify`, `--amend`, `git add -A`, or `git add .`.
- Commit messages carry no `Co-Authored-By` or tool-attribution trailers.
- Default to no comments. Add one only where the reason cannot be read off the code, and keep it to
  one line. Count what you added before declaring work complete; a refactor adds zero.
- No em dashes in comments. Use a comma, a colon, parentheses, or a second sentence.

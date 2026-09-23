# LintelJS UI

The design system from `ai-manager`, published as `@linteljs/ui` (framework-free: compiled styles,
icons, springs, types) and `@linteljs/ui-react` (markup and Zag machines over it). The full plan is
`~/Desktop/linteljs-ui-plan.md`; the queue is the Notion page "LintelJS UI".

## Read the documentation before editing, not after a guess fails

Before designing any behaviour, motion or style, read the LLM text for the library that owns it.
Designing first and reading second is how the kit ended up animating a collapse against Zag's
contract instead of with it.

- **Zag** — `zagjs.com/llms-react.txt` (every component's React docs as text; `llms.txt` is the
  index, `llms-full.txt` every framework). Read the component's section, including its animation
  and styling notes, before wiring its machine. The `.mdx` sources are at
  `raw.githubusercontent.com/chakra-ui/zag/main/website/data/{guides,components}/<name>.mdx`, and
  the machine source under `node_modules/.pnpm/@zag-js+<pkg>@<v>/…/dist/*.mjs` is the real contract
  and settles anything the docs leave open.
- **StyleX** — `stylexjs.com/llms-full.txt` is the whole documentation as text; read it, not a
  memory of it. `stylexjs.com/docs/llm-resources` is the one-page rule summary. What the docs do
  not list (an at-rule, a selector) is not supported until a compiled `dist/styles.css` shows it.
- **Motion** — `motion.dev/docs`.
- **MDN** for anything CSS or DOM, and the spec it links when the behaviour is subtle. Check a
  feature's Baseline line before relying on it, and compare it with what the kit already ships.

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

## Reach for the machine before writing the behaviour

If `@zag-js/<name>` exists for what you are building, it owns the contract. Ours does not get to
be "close enough": the hand-rolled versions in this repo were each missing something a machine
had, and none of it was visible from the markup.

- **Switch** was a bare `<button role="switch">`, so it could not participate in a form at all.
- **Disclosure** wrote `hidden` statically and flipped it in an effect, so it rendered wrong with
  no JavaScript. `@zag-js/collapsible` was already a declared dependency, imported nowhere.
- **SegmentedControl** hand-rolled roving tabindex, arrow wrapping, a `getComputedStyle` RTL sniff
  and a thumb animation that `getIndicatorProps()` does for free.

Two habits that go with it:

- **Pass every prop the machine accepts.** Slider took none of `name`, `form`, `invalid`, so it
  rendered the machine's hidden input and submitted namelessly. Read the machine's `props()` and
  wire the whole surface, not the three props the current screen happens to need.
- **`mergeProps` around a Zag getter, never a bare spread.** `{...api.getTriggerProps()}` beside
  your own `onClick` silently drops one of the two, and which one depends on the order you typed
  them in. `mergeProps` is exported from `@zag-js/react` for exactly this.

Where a machine is deliberately *not* used, the reason is the version line: every `@zag-js/*` here
is on 1.44.x, and `@zag-js/field` only exists as `2.0.0-next`, which depends on `core@2.0.0-next`
and would put two runtimes in one tree. So the field contract is a hook, `useField`, and Ark UI
does the same thing for the same reason. Check this before assuming a missing machine is an
oversight.

## What this pass settled

Written down because each one was derived once, expensively, and a fresh session would otherwise
re-derive it or quietly contradict it.

- **Zag machine props do not need to be referentially stable.** This repo believed the opposite and
  three comments asserted it. No machine tracks `positioning`; `menu`, `select` and `combobox` each
  rebuild `{ ...defaults, ...props.positioning }` every render. Hoisting a config object for
  "stability" buys nothing.
- **A cast is where a bug hides.** `type as ToastTone` was covering a real mismatch: Zag emits
  `"warning"`, the kit's vocabulary is `"warn"`, so warn toasts drew no icon. Map at the boundary.
- **Two tone axes, not five vocabularies.** `Tone` is `neutral | info | success | warn | error`
  and `Intent` is `default | destructive`. A component picks one axis; it does not invent a third.
- **`part(name, ...styles)` is the only way a class reaches the DOM.** Never `stylex.props` and
  `cx` as a pair, which was the shape at 133 sites and is what let the motion helpers' hard-coded
  BEM selectors drift from the markup that was supposed to emit them. Motion queries
  `[data-part]`, which the anatomy owns, not a class string.
- **One entry point per kind.** Shared logic is `./utils/<category>Utils.ts`, sub-components are
  `./partials/*.tsx`, values are `constants.ts`. Utils are grouped by category, not by consumer.
- **No `any`, and never a rule turned off to allow one.** Derive the type from the library's own
  declaration instead: `NonNullable<Parameters<typeof mergeProps>[0]>` is the loose shape Zag
  already declares, so the looseness stays theirs.
- **No inline object types.** Name the interface, even for a one-field return.
- **`packages/ui/src/styles.ts` is generated** by `scripts/buildStyles.ts` from the folder layout.
  Barrels are not the tree-shaking problem people repeat that they are: measured here, importing
  `Button` alone pulls 16.8 kB against 376.6 kB for the whole surface. A hand-maintained barrel is
  a second list of what exists, and that is what drifts.
- **Every form control goes through `useField`.** A hint is `aria-describedby`, guidance; an error
  is `aria-errormessage`, which ARIA only honours while `aria-invalid` is true. Passing an error is
  what makes a field invalid, so the two cannot disagree.

## Verify by measurement, not by reading the source back

- StyleX silently drops some properties, so confirm a style change by grepping `dist/styles.css`.
- Confirm an animation with `element.getAnimations()` and per-frame sampling, never an off-frame
  `setTimeout` grid and never `getComputedStyle`, which misreports colour mid-transition. The tab
  does not throttle `requestAnimationFrame`, so a per-frame sample is honest.
- Some generated files say so on line 1. Edit the source they are generated from.
- **Wait for the settled state before reading the DOM.** `apps/storybook` is the specimen, and
  three wrong conclusions this pass came from measuring mid-transition, one of which blamed
  `mergeProps` for a regression that was a wedged dev server. Poll for `hidden`, for the final
  state, or for `getAnimations()` to empty, then inspect. Bound any rAF loop by wall clock.

## House rules

- Run `pnpm check` before declaring implementation work complete. It currently stops at
  `test:coverage` because the repo has no tests; everything before it must pass.
- Run `pnpm lint:fix`, not lint without fixes.
- Never use `git stash`, `git reset`, `--no-verify`, `--amend`, `git add -A`, or `git add .`.
- Commit messages carry no `Co-Authored-By` or tool-attribution trailers.
- No em dashes in comments. Use a comma, a colon, parentheses, or a second sentence.

## Comments: the default is none

Asked for repeatedly, and the failure is never disagreement, it is drift: agreeing, then writing
blocks again two edits later. So this is a budget, not a preference.

**One line, and only for a fact the code cannot state.** A block comment is a defect. If the
explanation needs a second line it is documentation, and documentation belongs in
`~/Desktop/linteljs-ui-plan.md` or the specimen page, not beside the code that obeys it.

Four tests, in order. Delete the comment unless it passes all four.

1. **Does it say something the identifiers do not?** `// A portal, or nothing on the server` above
   `portal()` says nothing. Rename before you annotate.
2. **Would removing it cause a wrong edit?** Keep `restDelta is ignored alongside visualDuration`.
   Delete `The scrim behind a dialog`.
3. **Is it the reason rather than the behaviour?** The behaviour is in the code underneath. Only
   the *why* is worth a line, and a why that is really design rationale goes in the plan.
4. **Is it still true?** A wrong reason is worse than none, because the next person prices a
   constraint against it. Three comments in this repo asserted a Zag rule the machine source
   contradicts, and they shaped the code around them.

A pure refactor adds zero. Before saying any coding work is done, count the added comment lines in
the diff and cut anything that fails the four tests:

```
git diff -U0 | grep -cE '^\+\s*(//|/\*|\*)'
```

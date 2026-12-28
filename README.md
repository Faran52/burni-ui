# LjD (LintelJS/Design)

A macOS-inspired design system for React, built on Zag machines.

> **Content is flat and quiet, chrome is glass and alive.**

This repo is the port of `ai-manager`'s design system. The visual target is
`~/Projects/_refs/mocks` — 20 specimen pages where every value was settled by drawing the thing and
looking at it. **The mocks are the reference; this is the translation.**

---

## Layout

```
packages/tokens/          @linteljs/design-tokens — the scales, as typed data and as CSS
  src/colour.ts             colour roles
  src/scale.ts              type, radius, fonts, material
  src/motion.ts             the spring vocabulary
  src/emit.ts               writes dist/tokens.css

packages/ui/              @linteljs/design
  assets/svgs/*.svg         icon sources, real SVG files
  scripts/buildIcons.ts     svgs -> typed registry
  src/types.ts              types shared across directories
  src/utils/*Utils.ts       helpers, grouped by category
  src/components/
    internal/               no public API: icons, the material layer, the shared option row
    primitives/             depends on no other exported component
    composites/             renders another exported component
```

### The rules this layout follows

| | |
| --- | --- |
| **One entry `.tsx` per component** | `Table.tsx`. Everything else it renders goes in `./partials`, `.tsx` only. |
| **Types live in the component file** | `SelectOption` is in `Select.tsx`. Only genuinely cross-directory types go in `src/types.ts`. |
| **Constants closest to their consumer** | `DISMISS_MS` lives in `ToastProvider.tsx`. `src/config/constants.ts` is for values spanning directories, and does not exist until one does. |
| **`utils/*Utils.ts` by category** | `motionUtils` holds reduced-motion, collapse and FLIP because they are one subject. Not one file per function. |
| **CSS beside its component** | `Button.tsx` and `Button.css` in the same folder, the way `ai-manager` does it. |
| **Arrow functions throughout** | Including generics: `export const Table = <Row,>(…) => {…}`. |
| **Same bucket, relative import. Different bucket, alias.** | `./partials/TableHead.tsx` but `@utils/motionUtils.ts`. Aliases live in `packages/ui/tsconfig.json`; `eslint.config.ts` reads them from there rather than restating them. |
| **Short to no comments** | A comment earns its place by saying something the code cannot. The design rationale lives in the mocks and in the plan, not here. |

### primitives vs composites

**A composite renders another exported component.** That is the whole test, and it is checkable
rather than a matter of taste.

`internal/` is neither: `material`, `option` and `icons` have no public API and are never exported,
so depending on them does not make a component a composite.

**`Table` is a primitive**, which surprises people. It does not render `Pagination` — its footer is
a `ReactNode` slot the caller fills. `DataTable` is the composite: it owns the query and renders
Table, Pagination and Loader together.

### The `ljd-` prefix

`ljd` is short for LintelJS/Design, and the split is deliberate:

- **Unprefixed custom properties are the public theming API.** `--card`, `--primary`, `--radius-md`.
  Redeclare them on `:root` to retheme. These are a compatibility promise.
- **`--ljd-` prefixed properties are component internals.** `--ljd-row-open`, `--ljd-switch-x`,
  `--ljd-table-max`. Implementation detail, free to change, do not theme them.

Class names are always prefixed: `.ljd-button`, `.ljd-table__subject`. Every framework adapter emits
the same class names over the same stylesheet, which is what makes one stylesheet serve six
packages.

---

## Translating a component from the mocks

The seven components here cover every archetype. Find the closest one and copy its shape.

| Archetype | Copy from | What it shows |
| --- | --- | --- |
| Presentational, variants | `Button` | Data attributes over conditional class strings. |
| Wraps a native control | `Checkbox` | Keep the real `<input>`; `indeterminate` is a property with no attribute. |
| Shared motion | `Disclosure` | `collapse()`, and uncontrolled-by-default. |
| Composes another component | `DisclosureCard` | Reuses the collapse with an axis rather than reimplementing it. |
| Zag machine + portal | `Select` | The hardest one. Start here for anything with a popup. |
| Provider + context | `ToastProvider` | One stack at the app root, two live regions. |
| Generic composite | `Table` | Columns as data, not as children. |

**The steps.**

1. Copy the stylesheet from `_refs/mocks/components/<name>.css` into the component folder as
   `<Name>.css`. **Strip the comments to a one-line header** — the mocks are a design lab and their
   comments are the record; this is a package.
2. Add its `import './<Name>.css'` to `src/index.ts`, in cascade order.
3. Write `<Name>.tsx`: class names and data attributes out, nothing else. No styling opinion.
4. If it needs behaviour, take the Zag machine. Do not hand-roll a keyboard contract; the mock's
   JavaScript was a stand-in for the machine and is deleted, not ported.
5. Export it from `src/index.ts`. Every name there is a permanent promise.

---

## Rules that cost real debugging time

These are not style preferences. Each one was a bug.

**A component must be correct before its behaviour attaches.** CSS owns every resting state;
JavaScript only animates between them. The Switch kept its thumb position in the mount script, so a
switch rendered `aria-checked="true"` sat at zero until something ran — wrong on the server, wrong
on any page that forgot to mount it.

**Every popup must portal.** A Card sets `backdrop-filter`, any filter creates a stacking context,
and a popup inside one cannot escape at any z-index. `position: fixed` does not help either.

**A component resets its own element.** `.ljd-switch` renders a `<button>` and relied on a
page-level reset that did not exist, so it wore a `2px outset` border everywhere.

**Motion's `.finished` resolves for `height` but not for transforms.** Awaiting it on a transform
leaves the element on screen forever at opacity zero: invisible, still clickable, still in the way.
Use a guarded timeout. `restDelta` is likewise ignored alongside `visualDuration`.

**CSS facts.** `border-collapse: collapse` drops `border-radius` entirely. Grid and flex items
default to `min-width: auto` and refuse to be narrower than their content. `table-layout: fixed`
with `width: 100%` rescales every declared column width. A `rotate` transition from the initial
`none` cannot interpolate and parks at its start value.

---

## Commands

```sh
pnpm check          # lint, lint:css, typecheck, test:coverage, build
pnpm lint:fix       # eslint --fix
pnpm --filter @linteljs/design icons    # rebuild the icon registry from assets/svgs
```

Linting is LintelJS's own layers, imported by subpath. `noInlineConfig` is on: a rule that needs
suppressing in a component is a rule that is wrong for components, and the fix belongs in
`eslint.config.ts` where the reason is visible.

---

## Styling

**StyleX**, authored by hand, with two supports:

- `pnpm --filter @linteljs/design stylex` runs the translator. It parses every stylesheet, classifies
  each rule, and writes `<name>/stylex/` with what StyleX can take and what it cannot, plus a
  coverage table. Treat it as a seed and a measuring instrument, not as the conversion.
- A component sitting at low coverage is telling you it has to be restructured before it is
  translated. That is worth knowing before starting.

Three things are worth stating because each one looked like a blocker and is not:

- **`defineVars` keeps literal names.** `stylex.defineVars({ '--card': '#1c2025' })` emits a real
  `--card`, so the public theming API is unaffected and consumers still retheme by redeclaring.
- **Parent-to-child styling is a documented recipe**, not a gap: the parent sets a variable, the
  child reads it. That is also how the flat tier is expressed.
- **A combinator where the component renders both elements is not a combinator problem.**
  `.ljd-table td` becomes a style on the `<td>` that `TableBody` already renders.

- **`@property` is not a gap either.** `stylex.types.number()` and `stylex.types.length()` exist to
  generate `@property` rules. Registration matters: an unregistered custom property is an untyped
  token, so it can be *read* fine but cannot be *animated* — verified empirically, the value never
  leaves its start.

The only thing left is `:has()`, and even that is usually avoidable by giving the component a
different style object for the case the selector was detecting.

See `~/.claude-personal/plans/temporal-sniffing-blanket.md` for the full plan, the 106-component
target, and the open questions.

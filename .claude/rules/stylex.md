---
paths:
  - "packages/ui/src/**/*.stylex.ts"
---

# StyleX and CSS

The rule set is `stylexjs.com/llms-full.txt`. Confirm every change in `packages/ui/dist/styles.css`,
never by reading the source back.

## Authoring

- Conditions nest inside a property value, never at the top of a namespace, and `default` is
  required (`null` for none). Pseudo-elements are top-level keys. Media inside a pseudo-class is
  documented; `valid-styles` rejects an object under `:is(...)`, so nest the other way round.
- Same-element attribute selectors (`':is([data-state="open"])'`) are right when the value only
  exists as a DOM attribute, as Zag's `data-*` do. Two conditions on one key collapse into one
  attribute selector: use a separate, later style instead.
- `null` removes a property; it cancels what an earlier composed style set.
- `background`, `border`, every `border*` shorthand and `animation` compile to nothing with no
  error. `eslint.config.ts` bans them; use longhands.
- `defineVars`/`defineConsts` live alone in their `.stylex.ts` and are imported by relative path.
- A dynamic style mangles a custom property's name, so a rule reading it by name finds nothing.
  Share a JS value through `defineVars`, setting and reading through the same object.
- `keyframes` accepts typed properties only, not custom properties. Lint and build both accept that
  mistake and only `pnpm typecheck` rejects it, so run typecheck (or `pnpm check`) after any
  `.stylex.ts` edit.
- `valid-styles` is stricter than the compiler (it cannot read module constants, allows one
  `maskComposite` keyword, and lags new properties). When they disagree, compile and grep. Teach it
  a missing property with a narrow `propLimits` entry, never by turning it off.

## Compiled output

- `::after` compiles to `:after`; grep the single colon. `marginBlockStart` compiles to
  `margin-top`. Atomic rules are deduplicated, so a count proves nothing about one element.
- `@starting-style` compiles and the lint accepts it. `transitionBehavior` is missing from
  `valid-styles`: add a narrow `propLimits` entry in `eslint.config.ts` if you use it.

## CSS traps

- `backdrop-filter`, `opacity` below 1, `filter`, `mask`, `clip-path`, `mix-blend-mode` each make a
  backdrop root, so nothing inside a glass panel can be glass. An arrowed panel keeps its glass on
  `::before`. A glass entrance never animates opacity.
- Individual `scale`/`translate`/`rotate` apply before `transform`: never scale the element whose
  `transform` carries its position.
- `background-image` animates discretely; transition registered custom properties instead. An
  unregistered custom property cannot interpolate (`stylex.types.*` registers it).
- A grid track cannot shrink below its item's padding: put padding on an inner element.
- `display: none` leaves a transition nothing to start from; hide with `visibility` where an
  element must transition in.
- `internal/collapsible/Collapsible.stylex.ts` is the collapse's contract with Zag (transitions,
  hold keyframes, `visibility`). Read "Motion and visibility" in `components.md` and run
  `apps/storybook/src/data-display/Accordion.test.tsx` before changing it.
- SVG: a zero-length dash with `stroke-linecap: round` draws a dot. Give the gap more than the
  path (`1 2` against `pathLength="1"`).

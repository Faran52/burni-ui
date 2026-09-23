---
paths:
  - "apps/storybook/**"
---

# Stories

Storybook's rules are `storybook.js.org/llms-full.txt`; read the relevant page before writing.

- `updateArgs` is asynchronous. A machine that reads its controlled value right after a change
  (PinInput) needs a story-local `useState` owner, and a continuous drag must not go through
  `updateArgs` either: it re-renders the Controls panel every move.
- Never hold React state in a render function that calls `useArgs`; put it in its own component.
- A controlled prop (`open`, `edit`, `visible`) gets a control only in the story that wires it to
  its change callback. Elsewhere its control is off and the machine owns the state.
- Every boolean control states its default in `args`. A prop whose unset value means something
  (`invalid`, `pressed`) uses `unsetOrBoolean()` from `src/constants.ts`.
- A form in a story uses the kit's Button. Story data lives in its story file; values several
  stories share go in `src/constants.ts`; glyphs are SVGs in `assets/svgs` drawn by `Mark`.

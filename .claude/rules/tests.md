---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Tests

Vitest: `vitest.dev/llms-full.txt`. Stories as tests (portable stories, browser mode):
`storybook.js.org/llms-full.txt`. Read the page before writing a new kind of test.

- Two projects. `unit`: happy-dom, `packages/*/src/**/*.test.*`. `browser`: headless Chromium
  through Playwright, `apps/storybook/src/**/*.test.*`. Stories run through `composeStories(...)` and
  `story.run()`; input is `userEvent`/`page` from `vitest/browser`; motion is `measure()` from
  `src/utils/measureUtils.ts`.
- `stories.test.tsx` runs `axe.run` on every story and fails on any violation. The Accessibility
  addon's own check never fails outside Storybook's Vitest addon (it reads an internal
  `VITEST_STORYBOOK` flag), so do not rely on it.
- In the browser project `@linteljs/design-react` resolves to source, but CSS comes from
  `@linteljs/design`'s `dist`. Rebuild `@linteljs/design` after a style change before running motion tests.
- Many identical failures point at the harness first. Never clear `document.body` between stories:
  it breaks React's unmount. Portable stories clean up on the next `run()`.
- Under `story.run()`, `updateArgs` reaches no store, so a story whose controlled value goes through
  it never changes (a ToggleGroup item stays `off`). Render the component with a `useState` owner
  and `createRoot` instead. Only an uncontrolled machine (Accordion) updates inside a story.
- `userEvent` for every interaction; no `fireEvent`, no `.click()`.
- No jest-dom matchers: `expect(el.getAttribute('aria-expanded')).toBe('true')`.
- Test a behaviour a user can observe, once. Do not test React, Zag or StyleX themselves.
- Prove a new test can fail: break the behaviour, watch it go red, restore.
- happy-dom has no layout (every rect is zero) and no CSS animations. Layout and motion belong in
  a real browser, not faked here.
- "There are no accessible roles" means a role inside an `aria-hidden` subtree, except for a part
  Zag measures before showing (Slider's thumb): use `findByRole` there.
- `noScript.test.tsx` renders to a string: it catches a component deciding something in an effect.
- `@linteljs/design-tokens` resolves to source in tests (`vitest.config.ts`), so tokens are measured.

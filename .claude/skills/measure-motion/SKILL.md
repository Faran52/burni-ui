---
name: measure-motion
description: Measures an animation, transition or layout change in the LintelJS UI Storybook frame by frame in Chrome. Use whenever a change affects motion, size, visibility or timing, or the user reports that something animates wrong, snaps, jumps or lingers. Run it before handing any visual change to the user.
---

Motion is judged by numbers from real painted frames, never by reading the code back or by one
screenshot. The probe is `window.__motion` in every Storybook story
(`apps/storybook/src/utils/measureUtils.ts`). MDN (Web Animations, CSS Transitions) and
`motion.dev/llms.txt` are the references for what the numbers mean.

## 0. Cover every path

Measure each consumer of the changed code (Accordion, Disclosure, DisclosureCard horizontal…) and
each path: first open from a closed mount, close, reopen, reversal both ways, rapid clicks, and a
panel that mounts open (no animation). Measure before claiming anything to the user.

## 1. Make the tab able to measure

Load the story's iframe (`/iframe.html?id=<story-id>&viewMode=story`) and run
`await window.__motion.frameRate()`. It must report `visible: true` and roughly 60 fps or more.
If it is hidden or at 1 fps, rAF is paused: restart Storybook, close the tab session, open a new
one. Do not measure, and do not explain a result, from a hidden tab. If it stays hidden, ask the
user to bring the Chrome window forward.

## 2. Arm, act with real input, read

```js
window.__m = window.__motion.measure({ target: '[role="region"]', axis: 'height', ms: 1500 });
// then click with the `computer` tool, not element.click(): focus and hover differ
const r = await window.__m.done;
```

`measure` samples the target after every paint (size, `data-state`, `hidden`, the computed
`props`, running animations) and logs `transition*`/`animation*` events and `hidden`/`data-state`
changes with timestamps, until `ms` of wall clock pass. The report gives `startMs`, `settleMs`,
`from`, `to`, `maxStep` (largest change between two frames), `reversals`, `events` and a
compact `trace`.

## 3. Read it honestly

- A jump: `maxStep` at or above a third of the travel. A snap: fewer than five frames strictly
  between the start and end sizes. `Accordion.test.tsx` asserts both, so use the same bar by eye.
- Set `ms` longer than the motion plus Zag's hold (`--motion-collapse` plus a margin). A report cut
  off mid-motion is not a hang.
- A snap is a start with no frames between the two sizes, or a `data-state` change with no
  transition or animation event after it.
- A hang is frames at a near-final value long before `hidden` lands or `settleMs`.
- Arm on a settled page. Measuring mid-transition from an earlier click gives nonsense.
- Judge jank in the full UI (`/?path=/story/…`) too: the Controls panel shares the main thread.
- A synthetic event is not a user event: synthetic mouse events set no `:hover` and differ on focus.
- For a 1px join, clone the element, freeze it (`animation: none`) and scale the page 12x.
- `getComputedStyle` misreports colour mid-transition and some button fills: judge colour from a
  screenshot. `resize_window` does nothing on a fullscreen window: audit widths in an iframe.

Report the numbers to the user (the trace, `maxStep`, timings, the events that matter), not an
impression.

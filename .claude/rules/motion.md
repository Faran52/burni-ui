---
paths:
  - "packages/ui/src/utils/motionUtils.ts"
  - "packages/tokens/src/motion.ts"
  - "packages/ui-react/src/components/data-display/table/**"
---

# Motion

Motion's reference is `motion.dev/llms.txt`.

- A spring's `visualDuration` is not its CSS length. A CSS curve for a spring is Motion's own
  `String(spring({ keyframes: [0, 1], ...spec }))`, cut where it is within 0.2% of rest; a test pins
  `--motion-collapse` to the `collapse` spec.
- `restDelta` is ignored alongside `visualDuration`, so a JS spring's tail drifts for frames after
  there is anything left to see: cut it by watching the value.
- `.finished` does not resolve for transform animations: guard an awaited close with a timeout.
- Motion composes its own `transform` from `x`/`y`/`scale`; animating raw `transform` on the same
  element loses. Pick one channel.
- FLIP runs in `useLayoutEffect` (after paint is a frame late) and records `offsetTop`, never a
  rect, which includes transforms mid-flight.

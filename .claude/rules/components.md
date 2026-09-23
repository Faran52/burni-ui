---
paths:
  - "packages/ui-react/src/**/*.tsx"
  - "packages/ui-react/src/**/*.ts"
---

# Components over Zag machines

Read the component's section of `zagjs.com/llms-react.txt` first, including its animation and
styling notes. The machine source in `node_modules/.pnpm/@zag-js+<pkg>@*/…/dist/*.mjs` settles
anything the docs leave open.

## One component per machine

- Each machine is wrapped once, as its own kit component, and everything that needs it composes
  that component. `@zag-js/collapsible` is the internal `Collapsible`, used by Disclosure,
  DisclosureCard and every Accordion row. Never call a machine inline in a second component.
- Every `@zag-js/*` here is 1.44.x. `@zag-js/field` exists only as `2.0.0-next` (a second `core`),
  so the field contract is the `useField` hook by design.

## Wiring

- Props extend `Omit<MachineProps, reshaped keys>` and the rest goes through the machine's
  `splitProps`, so every prop reaches it. Reshape only on purpose: `placement` for `positioning`,
  a boolean `onOpenChange`, string labels for `translations`, `id` from `useId`.
- State a default in the kit only where the kit owns it; `undefined` is safe to pass (`useMachine`
  strips it). Keep a conditional spread only where the machine derives a default from another prop.
- Prop getters go on the element itself. Compose handlers with `mergeProps` (`machinePart` does),
  never beside a bare spread. A `style` prop beside a getter's spread replaces the machine's.
- Where Zag leaves out or misplaces an attribute, fix it in the component (`mergeProps` it in,
  `omit` it out) with a one-line `Zag 1.44 …` comment. Never `pnpm patch` Zag: a patch applies
  only inside this repo, and an app that installs the kit gets the unpatched machine.
- Machine props need not be referentially stable: machines track by value, and `positioning` is
  rebuilt every render regardless.
- Follow state (`api.dragging`, `data-state`) rather than pointer handlers on the control.
- Read documented `data-*` attributes (`data-placement`), not runtime-only `api` fields.
- A submenu's `placement` and `gutter` are dead: the menu machine overrides them after yours.

## Popups and layers

- Popper copies `z-index` from the content onto the positioner: author the level on the content.
  Use `transform-origin: var(--transform-origin)`, which needs the arrow part to be exact.
- A placement changed while open needs `api.reposition()` (`useReposition`).
- Every popup portals; inside a Dialog it portals into the dialog's content (`LayerContext`).
  A Dialog portals to the body.

## Motion and visibility

- Zag's lifecycle waits only on CSS `animationend`. The collapse is CSS transitions (size and fade)
  plus a same-length hold keyframe Zag waits on, and a closed panel is `visibility: hidden` at zero
  height (Notion, "Accepted custom pieces"). A reversal keeps position continuous but restarts its
  curve from rest: it does not carry velocity, as the plan's Continuity principle asks. A surface
  that must carry velocity needs a Motion spring and a kit-owned visibility hold, so raise it with
  the user. Where the Desktop plan still calls collapse a JS spring, this rule supersedes it.
- One writer per attribute: the machine owns `hidden` and `data-state`. Never override them in
  markup (`hidden={!api.open}`) or imperatively; two writers made the first close snap.
- On an open, Zag commits the state first and `data-state` one microtask later (`setInitial` uses
  the React adapter's `flush()`, which is `queueMicrotask(flushSync)`). It removes `data-state`
  from the open panel when the enter animation ends, and a panel that mounts open has none. Never
  key a first-frame style (`@starting-style`) to `data-state`.
- Nothing animates on mount: an animation there says something happened when nothing did.

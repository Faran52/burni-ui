# FLAGS: the eight form-control pass

Every question, ambiguity and judgement call, with what I assumed so I could keep moving.
Nothing here blocked a component; all eight landed.

## Machines adopted

Seven new `@zag-js/*` packages, all resolving to `^1.44.0`, all sharing the one
`@zag-js/core@1.44.0` already in the tree (`ls node_modules/.pnpm | grep '@zag-js+core'` prints
exactly one line):

- `@zag-js/number-input@1.44.0` (pulls `@internationalized/number`, its own dependency)
- `@zag-js/password-input@1.44.0`
- `@zag-js/pin-input@1.44.0`
- `@zag-js/tags-input@1.44.0`
- `@zag-js/toggle@1.44.0`
- `@zag-js/toggle-group@1.44.0`
- `@zag-js/editable@1.44.0`

`@zag-js/radio-group` was already a declared dependency (SegmentedControl uses it) and needed no
install. None of the eight existed only as `2.0.0-next`, so nothing was skipped.

---

## The one thing that changed four components

**A machine's own default only applies while its key is absent, and passing `undefined` is not
the same as passing nothing.** Zag's `RequiredBy<Props, PropsWithDefault>` runs its value types
through `Required<T> = { [P in keyof T]-?: NonNullable<T[P]> }`, so `useMachine`'s parameter type
(`Partial<T["props"]>`) rejects an explicit `undefined` for every prop the machine defaults, under
this repo's `exactOptionalPropertyTypes: true`.

I considered three answers and rejected two:

1. **Restate the machine's defaults as the kit's own** (what Slider does with `min = 0, max = 100,
   step = 1`). Rejected for NumberInput once I read the source: the doc comment says
   `allowOverflow` defaults to `true` and the machine says `false`, and `step` is not a constant
   at all, it is `getDefaultStep(step, formatOptions)`, which returns `0.01` rather than `1` under
   a percent format. Copying those numbers is one fact written twice, and one of the two copies
   was already wrong in the docs.
2. **A `passed()` helper in `@utils/propsUtils.ts`** that strips undefined keys. TypeScript cannot
   verify it without a cast: narrowing `props[key] !== undefined` gives
   `T[K] & ({} | null)`, which it will not accept as `Exclude<T[K], undefined>`. A cast is where a
   bug hides, so I did not ship one.
3. **What landed:** an explicit `...(x !== undefined && { x })` per defaulted prop, with a single
   comment line saying why. Verbose (10 lines in NumberInput, 7 in TagsInput, 3 each in PinInput
   and Editable) but cast-free, duplication-free and readable.

**Assumed:** verbosity there is the right trade. If you would rather have the helper, the only
honest version needs one `as` in `propsUtils.ts` and nowhere else.

---

## Toggle

**It is not a form control, and the machine says so.** `@zag-js/toggle`'s whole prop surface is
`["defaultPressed", "pressed", "onPressedChange", "disabled"]`. No `id`, no `name`, no `form`, no
`invalid`, no hidden input. It is a button that reports `aria-pressed`, which is a state, not a
value that posts.

**Assumed:** it still goes through `useField`, as instructed, for `hint` and `error`. Those land
on the button as `aria-describedby` and `aria-errormessage`, and `aria-invalid` comes from
`useField` alone because the machine has nothing to overwrite it with. If you want a Toggle whose
state posts, that control is Switch (a checkbox) or a one-item ToggleGroup, not this.

**Question:** should a pressed Toggle post anything? I assumed no. Adding a hidden input here
would be the kit inventing a contract the machine does not have.

---

## ToggleGroup

**Also not a form control.** `@zag-js/toggle-group` has no `name`, no `form` and no hidden input
either, and no `invalid` prop. The root's role changes with the contract: `radiogroup` when one of
N, plain `group` when `multiple`, and the items are `radio` or `aria-pressed` buttons to match.

**The group's name is `aria-label`, not a label element.** The machine gives the root an `id` but
no `aria-labelledby`, and `useField`'s `getLabelProps()` returns `htmlFor`, which needs a labelable
control. A `<div role="radiogroup">` is not one.

**Assumed:** a toolbar-shaped control rarely wants a visible group label, so `label` is the
accessible name only. If a visible one is wanted, it is a `<span id>` plus `aria-labelledby` and
about four lines.

**`deselectable` is exposed but the machine ignores it while `multiple`.** That is documented in
the machine's own types, and the prop description says so.

---

## RadioGroup

**No per-option description.** `RadioOption` is `{ value, label, disabled? }`. Checkbox has a
`detail`, so the asymmetry is visible, but the machine has no per-item description id to hang
`aria-describedby` on, and minting one per option is the kit inventing an id scheme beside the
machine's.

**Assumed:** the group-level `hint` carries the guidance. If per-option help is wanted, say so and
it is a `useId()` plus an index-keyed id per row.

**`invalid` goes down to every radio.** `invalid: described.invalid` into the machine puts
`aria-invalid` on each hidden input, and `useField` puts it on the `radiogroup` as well. Both are
allowed ARIA, and they agree by construction because they are the same value.

---

## NumberInput

**The value is a `string`.** `1.` and `-` are things a caller can be holding mid-keystroke and a
number is not, and the machine's own value is a string for the same reason. `onValueChange` hands
back a named `NumberValue` with both spellings, so a caller never has to `Number()` a
locale-formatted string itself.

**Assumed:** a string value is acceptable even though Slider takes a number. Slider cannot be
typed into; this can.

**`largeStep` and `smallStep` are Shift and Alt.** That is the machine reading the event, not the
kit, and the prop descriptions say which is which.

---

## PasswordInput

**The machine does not own the value.** `getInputProps()` writes no `value` and no `onChange`, so
`value`/`onValueChange` are the kit's, exactly as Input does it. The machine owns the reveal only.

**`form` and `maxLength` are not machine props** (they are absent from `password-input.props.mjs`),
so they go straight onto the `<input>`, which is what Input already does for `form`.

**The visibility trigger is `tabIndex: -1` and that is deliberate on Zag's part.** A screen reader
reaches the state through the input's own `type`, and the trigger would otherwise be a tab stop
between every password field and the next control. Left as the machine wrote it.

**Assumed** `revealLabel`/`concealLabel` as flat string props rather than exposing the machine's
`translations.visibilityTrigger(visible)` function. `Input`'s `clearLabel` is the precedent.

---

## PinInput

**The root needed `role="group"` and `aria-labelledby` from the kit.** The machine's
`getRootProps()` has an id but no role, and `getLabelProps()` points `htmlFor` at the hidden input,
which is `aria-hidden` and `tabIndex: -1`. Without a group role the label names nothing a reader
can land on, so the binding adds the role and points it at the machine's own label id
(`api.getLabelProps().id`, read once into a local). Ark UI's pin-input has the same gap.

**Assumed:** that is markup the binding owns rather than a machine bug worth working around.

**`onValueComplete` is tested through `rerender`, not through typing.** With a controlled `value`
the machine never becomes complete on its own: the prop is the source of truth and the test does
not advance it. The machine's `watch` tracks `isValueComplete`, so re-rendering with the full value
fires it, which is what a real controlled caller does.

**Not exposed:** `count` is required rather than defaulted, because a pin input with an unstated
length is a bug waiting to happen.

---

## TagsInput

**The tags post joined with `", "`, not `","`.** That is `valueAsString` in the machine, found by
running the test rather than by reading it. Worth knowing before a server splits on a bare comma.

**`inputValue` is the machine's, not the caller's.** `onInputValueChange` is exposed so a caller
can watch what is half typed, but there is no controlled `inputValue` prop: a tags field whose
entry box is controlled from outside fights the machine's own paste and delimiter handling.

**Assumed:** that asymmetry (controlled tags, uncontrolled entry) is what a caller wants. Adding
controlled `inputValue` is one more prop if not.

**`max` and `allowOverflow` are two different promises**, both kept: refusing the fifth tag, and
keeping it while marking the field invalid. The machine ORs `isOverflowing` into its own `invalid`,
so an overflowing field reads as invalid even when `useField` was given no error.

---

## Editable

**The input's accessible name had to go in through `translations`.** `getInputProps()` always
writes `aria-label: translations?.input`, defaulting to the string `"editable input"`. That beats
the `<label for>` the machine also emits, so the field name would have been replaced on every
Editable in the kit. Fixed at the layer that owns it: `translations.input = label`. The preview's
`aria-label` gets `Edit ${label}` for the same reason.

**No edit trigger is rendered, only save and cancel.** `activationMode` is how you enter edit mode
(focus by default, `dblclick` and `click` available), and `getEditTriggerProps()` would be a third
control saying the same thing. Save and cancel are rendered always; the machine hides them outside
edit mode with `hidden`, so they cost nothing when not editing.

**Assumed:** that is the right subset. `api.getEditTriggerProps()` is there if a pencil is wanted,
but it needs a pencil icon, which the kit does not have.

**`onValueRevert` fires with the machine's `previousValue`, which is only set on entering edit
mode.** Mounting with `defaultEdit` and pressing Escape reverts to `""`, because nothing ever
recorded a previous value. That is the machine's behaviour, not the kit's; the test enters edit
mode through the preview so it exercises the real path.

---

## Cross-cutting

**Four icons were added** to `packages/ui/assets/svgs`: `plus`, `minus`, `eye`, `eye-off`.
`pnpm --filter @burni-ui/design icons` regenerated `iconRegistry.ts` and `styles.ts` from them. There
was no eye and no plus in the kit, and a stepper or a reveal drawn with text would not scale with
the icon size.

**StyleX compiles `::after` to a single-colon `:after`.** Grepping `dist/styles.css` for `::after`
finds nothing and looks like a dropped property; it is not. Confirmed with a throwaway
`Probe.stylex.ts`, which was deleted. RadioGroup's dot uses it, and both the rule and the
`--burni-radio-dot-scale` custom property are in the built CSS.

**`:is([data-state="checked"])` compiles to a bare `[data-state="checked"]`.** StyleX unwraps the
`:is()`, so two conditions on one property would collide at equal specificity. Every invalid state
here is therefore a separate style object passed as a later argument (`dotInvalid`, `cellInvalid`,
`controlInvalid`), which `stylex.props` resolves deterministically, rather than a second condition
on the same key.

**No `default*` props anywhere except where the machine's uncontrolled mode is genuinely useful**
(`defaultVisible` on PasswordInput, `defaultEdit` on Editable). Every value in this kit is
controlled, which is the existing house contract, not a new decision.

**happy-dom has no layout, so nothing pixel-shaped is asserted.** Two things are therefore untested
here: the tags row wrapping at the shell's width, and the pin cells' 34px boxes. Both are visible
in Storybook.

**Native radio arrow-key navigation is not tested.** Zag's radio-group relies on the browser's own
behaviour for same-name radios rather than implementing a key map, and happy-dom does not implement
it. The test that would have covered it was dropped rather than faked; ToggleGroup's arrow test
does cover a roving-tabindex group, which the machine does implement.

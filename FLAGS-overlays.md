# FLAGS: the eight overlay and structure components

Every judgement call made without asking, with what was assumed so the work could keep moving.
Nothing here blocked a component; all eight landed.

## The version line held

All seven machines resolve at 1.44.0 against the one `@zag-js/core@1.44.0` already in the tree.
`ls node_modules/.pnpm | grep '@zag-js+core'` prints exactly one line, before and after. Nothing had
to be skipped for the `2.0.0-next` problem that keeps `@zag-js/field` out.

## Machine props deliberately not exposed

**`ids`, `dir` and `getRootNode`, on every one of them.** They are composition escapes for a host
that owns element ids or renders into a shadow root. No component in this kit exposes them, ids come
from `useId`, and direction is the document's. Assumed: keep that. They are a one-line addition each
if a consumer ever needs them.

**Popover and HoverCard: `triggerValue`, `defaultTriggerValue`, `onTriggerValueChange`.** That trio
is the machine's multi-trigger contract, where several triggers share one panel and the value says
which of them opened it. These components draw one trigger each. A shared-panel Popover is a
different component, not a prop on this one.

**Popover: `persistentElements`, `portalled`, and the five dismiss handlers** (`onEscapeKeyDown`,
`onFocusOutside`, `onInteractOutside`, `onPointerDownOutside`, `onRequestDismiss`). `portalled` is
always true because the panel always portals. The handlers are for a caller vetoing a dismissal,
which is what `closeOnEscape` and `closeOnInteractOutside` already say at the level this kit speaks.

**Listbox: `defaultValue` and `scrollToIndexFn`.** Controlled only, as Select is. `scrollToIndexFn`
is the virtualisation hook, and this list is not virtualised (below).

**Progress: `defaultValue` and `onValueChange`.** A progress bar is a readout, and the number is the
caller's. `onValueChange` can only fire from `api.setValue`, which nothing calls, so exposing it
would be a callback that never runs.

**Steps: `getProgressProps`.** It renders a second `role="progressbar"` for the stepper's own
percentage. The kit now has ProgressLinear, and two elements announcing the same fact is noise. A
caller who wants the bar can draw one from `step / steps.length`.

## API shape

**Popover's title is required, like Dialog's.** The panel is `role="dialog"`, and the machine only
writes `aria-labelledby` when it finds a title element in the DOM. A dialog with no name is nameless
to everyone who cannot see it, so the prop cannot be optional. `hideTitle` renders it sr-only, which
is the same escape Dialog offers.

**Popover always draws its head row, so the close mark is always there.** With `hideTitle`, the head
holds only the mark. Assumed: a panel that can be closed should say so; Escape and a click outside
are not discoverable. `closeLabel` is the machine's `translations.closeTriggerLabel`.

**HoverCard wraps its trigger rather than cloning onto it.** `cloneElement` is a lint warning and
`--max-warnings 0` fails on it. The machine's trigger props are element props, not button props, so
Button's `control` is the wrong home for them: the wrapper is a `span` with `display: inline-flex`,
because the popper measures the trigger and `display: contents` reports zeros.

**HoverCard's keyboard access is the caller's.** The wrapper adds no `tabindex`. A span with a
tabindex is a control that is not one, and Zag's own examples hang a hover card on a link. Pass
something focusable as the trigger, which the prop comment says and the stories all do.

**Accordion's `collapsible` defaults to true, against the machine's default of false.** A set whose
open section cannot be closed again, only replaced, is a deliberate choice rather than the resting
case. `collapsible={false}` still says it.

**Accordion animates each panel with Disclosure's `collapse`.** That needs a ref and a layout effect
per panel, which a loop in the parent cannot have, so each row is a partial. The alternative was no
animation, and a disclosure that eases beside an accordion that snaps is one kit with two answers.

**Accordion wraps every trigger in `<h3>`.** The pattern requires a heading, and no component can
know the level a page's outline needs here. Assumed h3. If that is wrong somewhere it wants a
`headingAs` prop, the way Panel has `titleAs`.

**Listbox is controlled and does not virtualise.** Select and Autocomplete window their lists
through `useOptionList` and `OptionPanel`; a standalone listbox of thousands of rows would want the
same, and the way in is `scrollToIndexFn` plus that hook. Assumed: a list you can count is cheaper
drawn, which is the same call Select's `async` prop already makes.

**Listbox groups go through the machine's group parts,** not the presentational `GroupLabel` that
OptionPanel draws. That is what gives each run a `role="group"` with a name. The group id is the
run's index, not the group's name: a group that is not contiguous starts a run every time it
reappears, and the name alone would give two elements one id. There is a test for it.

**Steps always draws its Back and Next row.** A wizard inside a Dialog whose footer already carries
those two would want to suppress it, and that is a `nav={false}` prop nobody has asked for yet.

**Steps shows the disabled state rather than hiding the button.** The machine writes `disabled` on
the triggers at either end, and this kit's rule is that an impossible action is absent, never greyed.
The two are reconciled by making the machine's fact visible: a spent button is dimmed, because a
live-looking button that does nothing is worse than either.

**ProgressCircular's label is always sr-only,** and it takes neither `hideLabel` nor `orientation`.
A ring has no room to print a name, and the figure in the middle is the value, not the label.

**Both progress components add `aria-labelledby` where a label is drawn.** The machine names the
progressbar with the formatted value, so a labelled bar announces as "62%, 62%". The label element
is ours to link, and `aria-labelledby` is what ARIA honours over `aria-label`.

**ProgressLinear and ProgressCircular are one commit, not two.** They share `useProgress` and one
generated `styles.ts`, so splitting them would have left the first commit exporting a component
whose files were not there yet. Every other component is its own commit.

**ScrollArea takes only `maxHeight`.** Its whole machine prop surface is `id`, `dir`, `ids` and
`getRootNode`, so there was nothing else to wire. The native scrollbar goes through
`scrollbar-width: none` rather than a `::-webkit-scrollbar` rule, which is one line and is what the
property is for.

## What the tests cannot say

**happy-dom has no layout: every rect is zeros.** So none of this is tested, in any of the eight:

- Popper placement and flipping, for all four popups.
- Scroll geometry, thumb size and thumb travel, and whether a ScrollArea bar appears at all, which
  is driven by a ResizeObserver reporting an overflow that never happens.
- The Steps separator stretching between marks.
- Accordion's collapse, which animates a height read from a rect that is always zero.

**Presence exits are not tested either.** The exit is a CSS animation and presence completes on
`animationend`, which no rendering engine is there to fire. What is tested is that the surface is in
the DOM while closed and hidden, which is the half that presence owns.

**ScrollArea's three tests are all markup**, and that is the honest ceiling for it here.

**Every popup has a portal test** and they all have the same shape: render the trigger inside a
`Card` carrying a `data-testid`, open it, and assert the card does not `contain` the panel. Removing
`createPortal` from `portalUtils` fails each one, which was checked.

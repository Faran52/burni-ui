# Changelog

The three packages share one version. Before 1.0, a minor version can change a name or a default; each
one is listed here.

## 0.3.1

Fixed:

- A `Carousel` no longer moves under a finger that rests on it in the middle of a swipe. It waited for the
  scroll to stand still and took that for the end, so the page slid on by itself, and a swipe could end a page
  too far. It now settles once the finger lifts.
- A swipe stops a `Carousel` that turns by itself, and its button says so. Scrolling the page past it no longer
  does.

## 0.3.0

New:

- `ContextMenu` opens at the pointer on a right click, and on a long press on a touch screen. It takes the
  same `items` and `onSelect` as `Menu`.
- `useTooltip` puts the tooltip on any element. With `controlFor`, one tooltip serves many elements,
  such as the days of a heatmap.
- `ResizeHandle` is the handle of a `PaneDivider` on its own, for a layout the app already has. The app
  holds the size of the pane in pixels, and the handle reports the new one from a drag or the keyboard.
- `OutputBlock` takes `children`, ready-made content such as rendered Markdown, shown in place of the text.
  `text` is still what is counted and copied.
- `Disclosure` has `lazy`, which renders its content only while it is open or closing.
- `Disclosure` has `size`. `sm` is a compact row for a dense list, as wide as its summary, or the full
  width when it has a `meta`.
- `ToastProvider` takes a `closeLabel`, which names the close button of every toast.
- `BarRow` shows a label that is cut off whole in a tooltip, by pointer and by keyboard. Only a label that
  is cut takes a tab stop.
- `Menu` shows the `hint` of a row that opens a submenu, such as what the submenu is set to.

Changed:

- The icons inside the components are redrawn as one set, with round ends and one optical size.

Fixed:

- A menu no longer drops under a sticky header or the like when one of its submenus opens.
- `Disclosure`, `DisclosureCard`, `Accordion` and the notes of a field open smoothly in a Tailwind app. Its
  base styles took a closed panel out of the layout, so it opened in one jump. A closed panel now has
  `aria-hidden` in place of `hidden`, and so do the buttons of `Editable` and the initials of `Avatar`.
- A long summary of a `Disclosure` no longer widens it past the space it has.
- A long label or group heading no longer stretches a menu: it stops at 20rem and the text is cut short.

## 0.2.2

Fixed:

- `Menu` calls `onSelect` for a row in a submenu. It was never called, so choosing one did nothing.
- A submenu follows the menu's `closeOnSelect`, `typeahead` and `loopFocus`.

## 0.2.1

Needs Zag 1.50, which 0.2.0 already lets in: with it, 0.2.0 has the first two faults below.

Fixed:

- Toasts at a start or end position come in on the correct side in a right to left layout.
- `PaneDivider` follows the pointer in a right to left layout.
- `PasswordInput` can be revealed when it is read-only.
- What Zag 1.50 fixes in the parts it runs, such as `Carousel`, `ColorPicker`, `Slider` and `Tooltip`.

## 0.2.0

To change when you update:

- `ProgressLinear`, `ProgressCircular` and `ScrollArea` need a `label`. On `ScrollArea` it is for a screen
  reader alone and takes the place of `aria-label`. On `ProgressLinear`, `hideLabel` keeps it off the page.

New:

- `Diff` draws the hunks of a patch, file by file, with the line numbers of both sides.
- `Prose` and `proseElements` style longer text. Give the elements to a Markdown parser, such as
  `react-markdown`, as its `components`.
- `Input` has `trailing`, for a unit, a shortcut or a button at the end of the field.
- `Editable` has `fill`, to take the full width.
- `AlertDialog` has `dismissable`. Set it to `false` for a question that has to be answered.
- `Alert` has `live`, to be read out by a screen reader as it appears.
- `CodeLine` has `copyText`, and `OutputBlock` has `copyLabel` and `copiedLabel`.
- A raised `Button` lights up where the pointer is. It stays as it was for reduced motion.

Fixed:

- A `HoverCard` on plain text opens from the keyboard.
- `OutputBlock` copies its whole text, also past the 20,000 characters it shows.
- `Status` wraps where there is no room, and its `info` tone has a colour of its own.
- Progress with a `max` of 0 says 0%, not NaN%.
- Popups and dialogs opened from a flat `Material` are flat all the way through.
- Marked lines in a `CodeBlock` can be read in the light theme, where some of their colours were too faint.
- Comments and line numbers in code are a little darker in the light theme, for the same reason.
- A long word in a `ScrollArea` breaks, where it made the whole area scroll sideways.
- A shortcut in a `Menu` keeps the order of its keys in a right to left page.

## 0.1.1

- The readmes show the build, the coverage, the version on npm and the React version needed.

## 0.1.0

The first release.

- 89 components for React 19: buttons, layout, navigation, inputs, data, feedback and overlays.
- Glass as macOS 27 draws it, as clear as you set it, and a flat tier for dense content.
- A dark and a light theme. One accent colour repaints both.
- Motion that follows the reader's reduced motion setting, and glass that follows reduced transparency.
- Every component is checked for accessibility in a real browser.

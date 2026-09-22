# FLAGS: the twelve presentational components

Every judgement call made without asking, with what was assumed so the work could keep moving.
Nothing here blocked a component; all twelve landed.

## Dependencies that did not come across

**CodeBlock — no syntax highlighting.** ai-manager used `prism-react-renderer`, which is a
dictionary of grammars rather than a style and is not in the budget. Assumed: port the surface.
`language` captions the block and reaches the DOM as `data-language`; nothing in the kit reads it,
so attaching a highlighter is a consumer's job. Also added a caption bar and `maxHeight`, neither
of which ai-manager had, because without them CodeBlock and CodeLine are the same component.

**OutputBlock — no markdown.** ai-manager parsed the text, chose between `MarkdownView` and a
literal block, and offered a raw/parsed toggle. That needs a markdown renderer plus a set of
heuristics about when tool output is prose (diff hunks stay literal, a lone bullet in a log stays
literal, two or more bullets become a list). Assumed: the port is label + length + bounded scroll +
CodeLine. Those heuristics were the interesting half of that component and they are gone. If they
matter, they are a composite over a markdown package, not a primitive.

**IconButton — no tooltip.** ai-manager wrapped every icon button in a real Tooltip and its comment
says why: "Icon-only means tooltip, not title: the name has to reach a keyboard too." No
`@zag-js/tooltip` here. Assumed: `aria-label` for the keyboard and the screen reader, native
`title` for the pointer. If a Tooltip primitive lands, IconButton should take it.

## API shape

**Alert — default tone is `error`.** ai-manager's Notice defaulted to error because it only ever
reported failures. Kept the reference default even though the rename to Alert and the widening to
five tones both argue for `info`. One-word change if you disagree.

**Alert — no live region.** ai-manager rendered a bare `<p>`; so does this. `role="alert"` was not
added, because an unasked-for live region double-announces when the caller already owns one, and
this kit has Toast for a message that must interrupt. If an Alert should announce on appearance it
needs a prop, not a default.

**IconButton — variants are Button's, not ai-manager's.** `ghost | toolbar | segment` are three
contexts, not three kinds of button, and a third vocabulary is what CLAUDE.md forbids. Assumed:
`ButtonVariant` and `ButtonSize`, composing Button, so it inherits the ramp, the focus ring and the
flat tier for free. `toolbar` becomes `variant="ghost"` lit by `pressed`; `segment` has no
equivalent and was really a SegmentedControl.

**IconButton — `title` rides Button's `control` prop.** `control` is documented for a machine's
trigger props but typed as `ButtonHTMLAttributes`, so `title` is in contract. If that reads as a
smuggle, Button should grow a `title` prop instead.

**IconButton — `pressed` paints one look over any variant.** `--accent` plus `--shadow-pressed`,
which is right for `ghost` and `subtle` and flattens `primary`. Assumed a primary toggle is not a
real thing. If it is, the pressed style has to branch per variant.

**Panel is a Card.** ai-manager drew its own sheet because ai-manager had no Card. Assumed: compose,
so the frost recipe is not written twice. The only difference from Card is that the title is an
`Eyebrow as="h4"` rather than a line of text, so a reader can jump to it. Two consequences:

- The `<section>` element is gone. An unnamed `<section>` is not a landmark, so it carried nothing
  the div does not. Making Panel a real region needs `aria-labelledby` and a generated heading id.
- Added `titleAs` (default `h4`), because no component can know where it sits in a page's outline.
  Delete it and hard-code `h4` if that is one prop too many.

**MetricCard is a Card plus an Eyebrow.** Its label and figure are not a `<dl>` pair: Card renders a
div and a `<dt>` outside a `<dl>` is invalid. Eyebrow can already be `as="dt"` if MetricCard ever
gets a `<dl>` root.

**`icon` is optional on EmptyState and SectionHeader.** ai-manager required it on both. Assumed a
design system should not force a mark, and an empty medallion is worse than none. EmptyState's
medallion does not resize what it holds (StyleX has no descendant selectors), so the prop documents
the roughly 40px it expects.

**SectionHeader's label is a `<span>`.** Matches the reference, and in practice it is often a
section heading. Not changed because the `plain` casing is not an eyebrow at all, so composing
Eyebrow with an `as` would only cover half the cases. Panel is the heading-shaped surface.

**EmptyState has no action slot.** ai-manager had none either, so an empty state cannot currently
offer the way out of being empty. Assumed: follow the reference. A `children` prop under the hint
would cover it in three lines.

**Eyebrow gained a `style` escape hatch.** MetricCard needs the label to be a flex row and Panel
needs a bottom margin on it, and neither is worth a prop. Same shape Skeleton and Button already
have.

**Tone defaults.** Alert `error`, Badge `neutral`, Eyebrow `neutral`, EmptyState `info` (ai-manager's
`accent`). Every component uses the kit's five-value `Tone` and none invents a third axis.

## English in the package

OutputBlock's caption is `` `${label} · ${n} chars` ``. Followed Pagination's precedent
(`sizeLabel = 'Rows per page'`, `formatRange`), so `formatLength` is the override. The `·` separator
itself is not overridable. `SectionHeader`'s count goes through `toLocaleString()`.

## Duplication left in place

CodeBlock and CodeLine share about six declarations (mono, `--code`, radius, scroll). Not extracted
to an internal, because the kit already duplicates the card glass recipe between Card and
DisclosureCard rather than sharing it. Say the word and it becomes `internal/well/Well.stylex.ts`.

## Repo state, not component state

**`apps/storybook` is untracked in the main checkout.** It was copied into this worktree (without
`node_modules` or `storybook-static`) so the stories could be written and built. Only the twelve new
`*.stories.tsx` files are staged; the rest of the app is still untracked, which matches the main
checkout.

**`.gitignore` and `eslint.config.ts` are modified and deliberately not committed.** Both carry
changes that already exist uncommitted in the main checkout: `storybook-static` ignored, and
`@linteljs/prefer-arrow-functions` turned off for `*.stories.tsx` (which `useArgs` in IconButton's
Toggle story needs). Left uncommitted so as not to collide with whatever the main checkout does with
them. Note that the committed story files depend on that eslint change to lint clean.

## Comments

25 added comment lines across twelve components, all single-line, after cutting thirteen that
restated behaviour or said what the identifiers already said.

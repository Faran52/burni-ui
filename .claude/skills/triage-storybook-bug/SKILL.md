---
name: triage-storybook-bug
description: Triages a bug the user filed against a LintelJS UI Storybook story, deciding whether it is a stale server, the story, a design question or a component bug. Use when the user reports something wrong in Storybook, or asks to continue with the Storybook bug list on the Notion page.
---

Classify before fixing. About half the reports so far were the story, not the component.

1. **Stale server?** Restart Storybook (`cd apps/storybook && pnpm dev`), rebuild
   `@linteljs/ui-react`, open a fresh tab, and reproduce. A stale server once hid six components.
2. **The story?** Static args on a controlled prop, a bare `<button>` instead of the kit's, state
   in a render function that calls `useArgs`, `updateArgs` racing a machine. Fix the story.
3. **Working, only looks wrong?** If the component does what its contract says and the complaint
   is about appearance or behaviour choice, it is a design question: report it with the facts and
   ask, do not "fix" it.
4. **A component bug.** Find the owning layer (Zag, StyleX, the kit), read its docs, fix there.

Reproduce with real input (the `computer` tool), not synthetic events: they differ for focus,
hover and typing. Judge jank in the full UI (`/?path=/story/…`), not only the bare iframe.
Measure motion with the `measure-motion` skill.

When it is done, the item on the "6. Storybook bugs" sub-page is ticked with the finding written beside it: what
was wrong, what it actually was, the commit, and what was measured. See the `ship-item` skill.

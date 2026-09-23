---
name: ship-item
description: Finishes a LintelJS UI queue item or bug fix, with checks, coverage, commits and the Notion write-back. Use when implementation is done, or the user says to commit or wrap up.
---

1. **Visual work goes on the review list:** see CLAUDE.md, item 6.
2. **Clean.** `pnpm lint:fix`. Drop leftovers from abandoned attempts. Count added comments with
   `git diff -U0 | grep -cE '^\+\s*(//|/\*|\*)'` and cut any that fail the CLAUDE.md tests.
3. **Cover.** Every file the work touched reaches 100%, branches included
   (`pnpm test:coverage`; the text report omits fully covered files). Prove each new test fails
   when its behaviour is removed, then restore the source.
4. **Check.** `pnpm check` passes. While the a11y backlog on Notion is open, the only failures
   allowed are its known axe violations: no story that passed axe may start failing.
5. **Commit.** One commit per piece of work (the fix, the tests, the docs). Message in a file:
   what was wrong, what it actually was, what was measured. `git add <paths> && git commit -F
   <file>`. Confirm `git status --short` is empty.
6. **Write back.** The Notion page "LintelJS UI" (`3e312afa-273e-8189-834e-fc54fe487c0c`) has
   one sub-page per section, every item a to-do. Tick the item on its sub-page and write the
   finding beside it as prose, with the hashes read from `git log`, never guessed before the
   commit exists. Update `Head:` and the test and coverage figures on "The plan". A custom piece
   beyond Zag or StyleX goes on "Accepted custom pieces" with its reason. Write the exact text
   yourself, then hand the edits to a `sonnet-high` agent.

   | Sub-page | id |
   | --- | --- |
   | The plan | `3e412afa-273e-81af-ae49-c4b1971dc62e` |
   | Before 4 | `3e412afa-273e-81cd-8b10-f646fc190d66` |
   | 6. Storybook bugs | `3e412afa-273e-8143-bf99-d09eb5f93ab6` |
   | 7. Code quality review | `3e412afa-273e-81e6-8ced-ca9f05b281c9` |
   | Accepted custom pieces | `3e412afa-273e-81b5-bbe1-d3cfa20c2d4f` |
   | Investigation | `3e412afa-273e-818b-b44c-fb0848e590b0` |
   | Closed | `3e412afa-273e-81dd-8a7a-ff0d7cf28cb3` |
   | For the full review | `3e412afa-273e-81b6-b259-e0b478f4c72b` |

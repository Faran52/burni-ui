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
6. **Write back.** On the Notion page "LintelJS UI" (`3e312afa-273e-8189-834e-fc54fe487c0c`),
   tick the item and write the finding beside it as prose, with the hashes read from `git log`,
   never guessed before the commit exists. Update `Head:` and the test and coverage figures. A
   custom piece beyond Zag or StyleX goes under "Accepted custom pieces" with its reason.

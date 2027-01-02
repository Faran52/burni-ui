---
name: ship-item
description: Finishes a burni-ui queue item or bug fix, with checks, coverage, commits and the ledger write-back. Use when implementation is done, or the user says to commit or wrap up.
---

1. **Visual work goes on the review list:** see CLAUDE.md, item 6.
2. **Clean.** `pnpm lint:fix`. Drop leftovers from abandoned attempts. Count added comments with
   `git diff -U0 | grep -cE '^\+\s*(//|/\*|\*)'` and cut any that fail the CLAUDE.md tests.
3. **Cover.** Every file the work touched reaches 100%, branches included
   (`pnpm test:coverage`; the text report omits fully covered files). Prove each new test fails
   when its behaviour is removed, then restore the source.
4. **Check.** Lint, types and the touched tests pass. The full `pnpm check` runs in CI on the push.
5. **Commit.** One commit per piece of work (the fix, the tests, the docs). Message in a file:
   what was wrong, what it actually was, what was measured. `git -C <folder> add <paths>`, then
   `git -C <folder> commit -F <file>` in a call of its own. Confirm `git status --short` is empty.
6. **Write back.** In the ledger, `led -p burni-ui done ID` for a finished row, or
   `led -p burni-ui set ID state=... next=...` for one with work left, with hashes read from `git log`,
   never guessed before the commit exists. Bring `NOW` up to date. The finding (what was wrong,
   what it actually was, what was measured) and the reason for any custom piece beyond Zag or StyleX
   go in the commit message.

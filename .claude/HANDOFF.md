# Where we left off (2026-12-17)

UI test suite for the OrangeHRM 5.9.1 public demo (`.claude/qa-project-context.md` "Project"). Playwright +
TypeScript, 3 browsers, CI on GitHub Actions (variables and secrets set by Darina).

## The workflow (skills in `.claude/skills/`)

1. `/explore-feature <feature>` -> `explore-feature/explorations/<feature>.md`
2. `/design-test-cases <feature>` -> `design-test-cases/test-cases/<feature>.md` (Darina approves)
3. `/write-ui-tests <feature> <TC ids>` -> `tests/e2e/<area>/`
4. `/review-tests <feature> <TC ids>` -> `review-tests/reviews/<feature>-<date>.md`
5. `/report-bug` -> `bug-reports.md`
6. `/test-report [ci [<run-id>]]` -> `test-report/reports/<date>.md`

## Where each feature stands

| Feature | Explored | Cases | Automated | Blocked |
|---|---|---|---|---|
| Login (and logout) | yes (not: session expiry) | TC-LOG-001..029 | 23 of 29: every Ready case | 6 (Q-2, 3, 4, 6, 8, 11) |
| PIM | yes | TC-PIM-001..028 | 25 of 28: every Ready case | 3 (Q-1, 4, 5) |
| Admin > User Management | yes (saving a user confirmed by the tests) | TC-ADM-001..023 | 4 of 23: P0 only | 2 (Q-4, 8) |

The questions are in each feature's exploration and test-case documents.

## Next steps

1. Admin > User Management P1 (9 cases), then P2 (8): `/write-ui-tests admin-user-management <TC ids>`, then
   `/review-tests`.
2. The Blocked cases once the questions are answered (they are open with no dev team: the demo is public).
3. A new feature: `/explore-feature <feature>` (area codes are in `design-test-cases/references/test-case-template.md`).
4. Nightly runs by hand; turn on its schedule in `.github/workflows/nightly.yml` when the suite stays stable.

## Waiting for the dev team

- BUG-01, BUG-02 (PIM), BUG-03 (Admin) in `bug-reports.md`: Low, waiting for confirmation.
- There is no dev team contact for the public demo; reporting upstream is Darina's decision.

## Moving to another computer

Everything is in Git except `.env` (copy it by hand, never commit it) and the saved session (run
`npx playwright test --project=setup` again). Claude's memory: copy `.claude/memory/*.md` (without README.md) to
`C:\Users\<you>\.claude\projects\D--opensource-automation-tests\memory\` (see `.claude/memory/README.md`).

## Rules that always apply

See `CLAUDE.md`: no commits or pushes by Claude, never read `.env`, no visible-text locators, assert in the UI, no
test data left (`npm run check:data`), a failing test may be a bug.

# Test review: admin-user-management - 2026-12-18

- Scope: P1, TC-ADM-003, 004, 006, 008, 010, 014, 015, 017, 018   Files: `tests/e2e/admin/admin-user-management.spec.ts`
  (003, 004), `tests/e2e/admin/admin-user-search.spec.ts` (006, 008, 010),
  `tests/e2e/admin/admin-add-user-validation.spec.ts` (014, 015, 017, 018); `src/ui/pages/user-form-page.ts`,
  `add-user-page.ts`, `edit-user-page.ts`, `system-users-page.ts`, `src/ui/fixtures/ui-fixtures.ts`,
  `src/ui/helpers/admin-texts.ts`
- Verdict: **Approve after fixes** (1 Medium, 2 Low)
- Runs: tsc ok, eslint ok, format:check ok; Chromium 12/12, Firefox 12/12, WebKit 12/12 (the write run, same code;
  only a header comment changed since); clean-up check: none of ours left (it lists "QA-123", another demo user's,
  see below)
- Does it fail (one wrong expected value each, Chromium, files restored, `cmp` with the backup identical):
  - 003 -> failed on the count after the reload ("(2) Records Found" vs "(1) Record Found")
  - 004 -> failed on the row's Status ("Disable" vs "Disabled")
  - 006 -> failed on the row's Username (lower case vs "QA-..." as saved)
  - 008 -> failed on every row's User Role ("ESS" x16 vs "Admin" x16)
  - 010 -> failed on the row's Username (own username + "x")
  - 014 -> failed on the message under User Role ("Requiredx")
  - 015 -> failed on the 41-character message (expected the "at least 5" text)
  - 017 -> failed on "Already exist" vs "Already exists" (message names the username)
  - 018 -> failed on "Invali" vs "Invalid"
- Extra checks:
  - 015, 41 characters typed at the 40-character step: failed on all 3 browsers (`toHaveCount(0)`, received 1).
    The length message shows without waiting for the server, so "no message at 40" proves something (no finding).
  - 004, the URL after Save: the toast shows on `/admin/saveSystemUser/<id>`, then the app goes to
    `/admin/viewSystemUsers` by itself (3 of 3 browsers). Finding 1.

## Findings
| # | Severity | File:line | What | Why | How to fix | Status |
|---|---|---|---|---|---|---|
| 1 | Medium | tests/e2e/admin/admin-user-management.spec.ts:134 | TC-ADM-004 calls `systemUsersPage.open()` right after the toast, while the app is still going to the list by itself | Two navigations race: `goto` can fail ("interrupted by another navigation"), or the app's redirect reloads the list after the test typed the username, and the count check times out. Passed 3/3 now, but it depends on timing | Wait for the app's own redirect instead of opening the list: `await expect(page).toHaveURL(urlEndingWith(APP_PATHS.systemUsers), { timeout: TIMEOUT.page })`, then `waitForRows()` (a fresh load from the server, as in TC-ADM-001), with a one-line comment | fixed |
| 2 | Low | src/ui/pages/add-user-page.ts:33 | `addEssUser` picks the ESS role with a bare `nth(2)`, while `ROLE_OPTION` (with `ess: 2`) lives in `system-users-page.ts` and is used only by the list filter | The same option positions are kept in two places; a change in one is missed in the other | Move `ROLE_OPTION` next to `STATUS_OPTION` in `user-form-page.ts` (both forms and the list use the same select) and use `ROLE_OPTION.ess` in `addEssUser` | fixed |
| 3 | Low | tests/e2e/admin/admin-user-search.spec.ts:1 | The header says "rows are found by the test's own user", but TC-ADM-008 uses no own user | The header promises something one test does not do | E.g. `// System Users search and filters; never asserts totals (shared demo list) (TC-ADM-006, 008, 010).` | fixed |

## Fixes (approved by the QA engineer: all three)
- 1: after the toast the test waits for the app's own move to the list (`toHaveURL`), then `waitForRows()`.
- 2: `ROLE_OPTION` moved next to `STATUS_OPTION` in `user-form-page.ts`; `addEssUser` uses `ROLE_OPTION.ess`.
- 3: header now "System Users search and filters; never asserts totals (shared demo list) (TC-ADM-006, 008, 010)."
- Rerun: tsc, eslint, format:check ok; all Admin tests 3 browsers 37/37 (setup + 12 each; every own user goes
  through `addEssUser`). Does it fail: TC-ADM-004 with "Disable" failed on the row's Status (restored, `cmp` identical).
  Clean-up check: none of ours; still lists "QA-123" (not ours).

## Case coverage
| TC | Test | All expected results asserted? | Notes |
|---|---|---|---|
| TC-ADM-003 | Admin cancels deleting a system user and it stays in the list | yes | the dialog title is checked before Cancel, so "count 0" proves it closed |
| TC-ADM-004 | Admin disables a system user and the list shows it as disabled | yes | first run confirmed the toast (R-20); finding 1 |
| TC-ADM-006 | Admin finds a system user by the username in other letter case | yes | the row is read by position after "(1) Record Found", not found by the username |
| TC-ADM-008 | Admin filters the list by the Admin role | yes | an empty search first, so the count changes when the role search answers (comment); no total asserted |
| TC-ADM-010 | Admin finds the system users of a picked employee | yes | one hint, then "(1) Record Found" and the own username |
| TC-ADM-014 | Admin cannot add a system user with an empty form | yes | Confirm Password not checked (Q-3), as the case says |
| TC-ADM-015 | ... shorter than 5 or longer than 40 characters | yes | extra check above: the 40-character step can fail |
| TC-ADM-017 | ... a taken username in any letter case | yes | a fresh form per value (loop of 3, the failure message names the value) |
| TC-ADM-018 | ... an employee name that is not picked from the hints | yes | |

No duplicates: TC-ADM-001 searches the exact username, TC-ADM-006 another letter case; the PIM name-hint test is on
another page.

## Possible app bugs seen while running
- None. Note for the clean-up check: since this run it lists "QA-123", a user these tests did not make (ours are
  `QA-` + 13 characters, and these tests save no other username). The users total went from 19 to 78 today: other
  demo users are active. Left alone (never touch other people's users). The check (and the Nightly step) will fail
  while it exists: narrowing it to our name format is a separate small change.

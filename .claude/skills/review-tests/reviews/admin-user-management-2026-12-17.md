# Test review: admin-user-management - 2026-12-17

- Scope: TC-ADM-001, TC-ADM-002, TC-ADM-005, TC-ADM-021 and the code they use   Files:
  `tests/e2e/admin/admin-user-management.spec.ts` (new), `tests/e2e/login/login-access.spec.ts` (3 paths),
  `src/ui/pages/system-users-page.ts`, `src/ui/pages/add-user-page.ts` (new), `src/ui/fixtures/ui-fixtures.ts`
  (`systemUsersPage`, `addUserPage`, `ownUsername`, `ownSystemUser`), `src/ui/pages/components/app-toast.ts` (error
  toast), `src/ui/helpers/admin-api.ts`, `admin-texts.ts` (new), `app-paths.ts`, `test-data.ts` (`testPassword()`)
- Verdict: **Approve after fixes** (1 Medium, 3 Low) - all 4 fixed on 2026-12-17 (see "Fixes")
- Runs: tsc ok, eslint ok, Chromium / Firefox / WebKit 7 passed each (+ setup: 22 passed), clean-up check clean (no
  `QA-` user, no `QA-Employee` employee; 16 users on the demo)
- Does it fail (Chromium, one broken expectation per test per round, files restored, hashes equal): 20 of 20 failed
  on the broken assertion:
  - TC-ADM-001: title "Add Usex", URL `viewAdminModule`, "(2) Record Found", role "Admin", employee "... QA-Employeex",
    status "Disabled". One wrong break first: the URL changed to Add User's own URL still passed, because that is the
    URL for a moment right after Save (it proves nothing either way); redone with a page never reached -> failed.
  - TC-ADM-002: "(2) Record Found", "Are you Surex", a shorter dialog text, "Successx", "Successfully Deletex",
    "(1) Record Found" after the reload (received "No Records Found").
  - TC-ADM-005: "(2) Record Found" before and after, "Errox", "Cannot be deletex", dialog count 1 (received 0).
  - TC-ADM-021: the Admin, Add User and Edit User paths replaced by the Reset Password page (open logged out) ->
    each failed on the login URL.

## Findings
| # | Severity | File:line | What | Why | How to fix | Status |
|---|---|---|---|---|---|---|
| 1 | Medium | `tests/e2e/admin/admin-user-management.spec.ts:36` with `src/ui/fixtures/ui-fixtures.ts:149` | TC-ADM-001 saves the user itself. If Save answers after the 30 s URL wait, the `ownUsername` teardown searches at once and can miss a user that the server saves a moment later. `ownSystemUser` waits for the save's answer in this case; the test's own Save does not. | A leftover `QA-` user is a real login on the public demo (with a made-up password), which only the clean-up check would find. The same slow save left a `QA-` employee in PIM (status log, P2 write). | Let `ownUsername` watch `POST /api/v2/admin/users` from its setup on, and in its teardown wait for a save that was sent but has no answer yet (up to `TIMEOUT.page`) before `deleteQaUsers()`. Then both TC-ADM-001 and `ownSystemUser` are covered (and `ownSystemUser`'s own wait can stay for its error message). Prove it as for `ownEmployee`: give up 1 ms after Save and check nothing is left. | fixed (widened: the save may not be sent yet, see "Fixes") |
| 2 | Low | `src/ui/fixtures/ui-fixtures.ts:148` | The comment says the user is deleted "before the employee", but the order only follows from the test listing `ownEmployee` before `ownUsername` (teardowns run in reverse order of setup). | A later test that lists `ownUsername` first deletes the employee first; whether the app deletes an employee that still has a user (and its user with it) is not known. | Make the order certain: `ownUsername` takes `employeeFirstName` as a dependency (it is then torn down before it), or reword the comment to say the test must list `ownEmployee` first. The dependency is the safer one; it costs one extra employee search in tests without an employee. | fixed (dependency) |
| 3 | Low | `src/ui/helpers/app-paths.ts:13` | `usersApi` is commented "(clean-up only)", but `ownSystemUser` also watches the save's answer on it. | The comment misleads a reader about what the tests use the API for. | "(watched on Save, and clean-up)" (PIM's `employeesApi` line says "setup and clean-up"). | fixed |
| 4 | Low | `src/ui/helpers/test-data.ts:25` | `testPassword()` takes up to 10 characters of `Math.random().toString(36)`; for rare random values that text is much shorter, so the password can be under 7 characters (e.g. "Qai7"). | Save would then be refused ("Should have at least 7 characters"): a rare, hard-to-explain failure. | Pad the random part to a fixed length, e.g. `.slice(2).padEnd(10, 'q').slice(0, 10)`. | fixed |

## Case coverage
| TC | Test | All expected results asserted? | Notes |
|---|---|---|---|
| TC-ADM-001 | admin-user-management.spec.ts "User adds a system user for an employee and finds it in the list" | yes (title, URL, count, role, employee, status) | the save toast is not checked (Q-9), as the case says |
| TC-ADM-002 | admin-user-management.spec.ts "User deletes a system user and it is gone from the list" | yes (dialog title and text, toast title and text, count after a reload) | also checks "(1) Record Found" before the delete (precondition) |
| TC-ADM-005 | admin-user-management.spec.ts "User cannot delete their own system user" | yes (toast title, text, no dialog, count) | uses `env.userEmail` (the logged-in username) instead of a hard-coded "Admin" |
| TC-ADM-021 | login-access.spec.ts "Logged-out user who opens the Admin / Add User / Edit User page is taken to the login page" | yes (login URL, username field) | the list page stays TC-LOG-016 |

Checked and fine: locators are text-free (position only with a comment: filter cell, form cells, select options,
password fields), rows found by the own username (XPath on test data), Delete by its icon; page objects have no
`expect`; titles are the case titles; describes have `@standard` / `@critical`; no `waitForTimeout`, `toPass`,
`force`, `getByText`; `deleteQaUsers()` refuses non-`QA-` names and checks the user is gone (the API delete with
`{ids}` worked in every run); TC-ADM-005 never confirms anything on the shared "Admin" row.

## Possible app bugs seen while running
- None.

## Fixes (2026-12-17, all 4 approved by the QA engineer)
- 1: the first proof (TC-ADM-001 stopped right after Save, 3 browsers) showed the planned fix was not enough: the
  teardown came before the page had sent the save (the page checks the username with a GET first), so there was no
  sent save to wait for. `ownUsername` now watches every `POST /api/v2/admin/users` from its setup on. In its teardown
  it blocks a save the page has not sent yet (`page.route` -> abort), waits up to `TIMEOUT.page` for the answer of
  one already sent (`waitForAnswers()`), then calls `deleteQaUsers()`.
  Proved with temporary changes (files restored, hash equal, no temporary lines left), 3 browsers each:
  - stopped right after Save: the unsent save was blocked every time, no user created;
  - save held 5 s by a route, stopped once it was sent: the teardown saw 1 save, waited, deleted 1 user.
- 2: `ownUsername` depends on `employeeFirstName` (as `_employeeFirstName`), so it is always torn down before it.
- 3: `usersApi` comment "(watched on Save, and clean-up)".
- 4: `testPassword()` pads the random part to 10 characters: always 13 characters.
- Runs after the fixes: tsc ok, eslint ok; Admin + access tests 49 passed on 3 browsers (with setup), Admin tests
  again after the last change 10 passed; clean-up check clean (16 users, no `QA-` user, no `QA-Employee` employee).

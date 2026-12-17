# QA Project Context

## Current status (short; update after every finished task, details go to the status log below)

- App under test: OrangeHRM OS 5.9.1 public demo (see "Project"). Login page checked live (fields, classes);
  not logged in yet. To do by Darina: `.env` and the GitHub variables/secrets (README "CI").
- Login explored (`explorations/login.md`): logged out, wrong login, logged-in landing and user menu, logout and
  Back after logout, return to the first page after login (Q-5, Q-7 answered; new Q-12). Not explored: session
  expiry. Saved session works; `auth.setup.ts` waits for the dashboard. TC-LOG-022, 023, 024 automated
  (`tests/e2e/login/login-session.spec.ts`, own login each; 82/82 with the whole suite on 3 browsers): 23 of 29
  covered, all P0 and Ready P1 automated, 6 still Blocked. Reviewed (`reviews/login-2026-12-17-5.md`): both
  findings fixed (TC-LOG-023 reloads after Back, step 4 in the case; `TIMEOUT.slowTest`), 3 passed per browser.
  Open questions Q-1..Q-6 in the exploration document. Area codes for the 12 modules are in the test-case template.
  Login test cases approved (`test-cases/login.md`, TC-LOG-001..029, 9 Blocked). P0 automated: TC-LOG-008, 014, 016
  in `tests/e2e/login/`, reviewed and all 5 findings fixed (`reviews/login-2026-12-17.md`). P1 automated too:
  TC-LOG-001, 002, 003, 007, 009, 015, 017, 018, 019 (17 login tests incl. setup, pass on 3 browsers).
  P1 reviewed: Approve, no findings (`reviews/login-2026-12-17-2.md`). Readability helpers added (`LOGGED_OUT`,
  `UNKNOWN_USER`, `watchLoginRequest`); test-title style kept as is. Review 3: all 4 findings fixed (setup now has
  `TIMEOUT.test`). P2 automated too: TC-LOG-004, 005, 006, 010, 011, 020, 028, 029 (new `login-page.spec.ts`
  `@standard`); 20 of 29 cases covered, the other 9 Blocked. P2 reviewed: Approve, both Low findings fixed
  (`reviews/login-2026-12-17-4.md`). Test summary on the CI run page (`scripts/run-summary.mjs`,
  `npm run report:summary`). CI green after the push of `d2554e6`: Main gate 25/25, Nightly 73/73, Known bugs ok
  (the summary table itself is shown only to signed-in users; not checked by Claude). `/test-report` skill added
  (step 6), reviewed twice (10 + 9 findings fixed), report layout: 1. the run's data, 2. analysis, 3. cases and
  bugs. Newest report: `test-report/reports/2026-12-17-3.md` (CI Main gate #2: passed, 24/24 on Chromium in 25 s,
  nothing to act on; every Ready case automated, 9 Blocked).
- PIM explored (`explorations/pim.md`): Employee List (filters, sort, pages), Add Employee rules and messages, one
  `QA-` employee created, edited and deleted (clean). BUG-01 (stale count after a too-long Id search) and BUG-02
  (500 on `/empNumber/abc`) added to `bug-reports.md` (Low, waiting for confirmation); Q-1..Q-3 in the exploration
  document. PIM test cases designed (`test-cases/pim.md`, TC-PIM-001..028: P0 3, P1 13, P2 12, all UI; 3 Blocked
  by Q-1, Q-4, Q-5), approved. P0 automated: TC-PIM-001 (`pim/pim-add-employee.spec.ts`), 006
  (`pim/pim-employee-list.spec.ts`, `ownEmployee` fixture), 020 (3 PIM pages in `login/login-access.spec.ts`);
  pass on 3 browsers. Reviewed (`reviews/pim-2026-12-17.md`), all 5 findings fixed. P1 automated (13 cases:
  `pim-employee-list`, new `pim-employee-profile` and `pim-add-employee-validation` specs); PIM 16/28 cases, 15
  tests pass on 3 browsers, no `QA-` employee left. P1 reviewed (`reviews/pim-2026-12-17-2.md`), all 4 findings
  fixed. P2 automated (9 cases): PIM 25/28 covered, the other 3 Blocked; 24 PIM tests pass on 3 browsers. One
  `QA-` employee was left by a slow `ownEmployee` save (deleted); `ownEmployee` now waits for the save's answer
  before failing. P2 reviewed (`reviews/pim-2026-12-17-3.md`), all 3 findings fixed; 3 browsers 25/25,
  clean. Committed (`3e18591`). Next: TC-PIM-022, 023, 025 after the dev team's answers (Q-1, Q-5, Q-4).
- Admin > User Management explored (`explorations/admin-user-management.md`, read-only: nothing saved, no password typed):
  list filters and sort, Add User checks, own user protections, logged-out view. BUG-03 added to `bug-reports.md`
  (spaces-only username search: stale count, like BUG-01; Low, waiting), Q-1..Q-7. Saving a `QA-` user not
  explored (needs a password): Darina decided the tests confirm it on their first run (texts not seen here are
  marked in the cases). Test cases designed (`test-cases/admin-user-management.md`, TC-ADM-001..023: P0 4, P1 9, P2 10, all
  UI; 2 Blocked by Q-4, Q-8; save-flow steps marked "(first run)"), approved. P0 automated: TC-ADM-001, 002, 005
  (new `admin/admin-user-management.spec.ts`, `ownSystemUser` fixture), 021 (3 paths in `login/login-access.spec.ts`); pass
  on 3 browsers, the first run confirmed Save -> list, the delete dialog and toast; no `QA-` user or employee left.
  P0 reviewed (`reviews/admin-user-management-2026-12-17.md`): all 4 findings fixed (the `ownUsername` teardown blocks an
  unsent user save and waits for a sent one); 3 browsers pass, clean. Ready to commit.

## Status log (newest first)

- 2026-12-17: code readability check of fixtures, helpers, utils and all specs (7 findings, all fixed): one
  `saveForm()` helper for the ownEmployee / ownSystemUser save; `env.username` / `env.password` (was userEmail /
  userPassword; the env vars are unchanged) and `hasCredentials`; shared list, dialog and toast texts moved to
  `APP_TEXTS` (`app-texts.ts`); local message names in pim-add-employee-validation; account-lock comment cut to
  2 lines; small helper clean-ups.
- 2026-12-17: comments checked in all 37 test files (tests/, src/): 13 fixed, `//` kept (no JSDoc, Darina's
  choice). Fixed: 3 out of date (`app-paths.ts` header and employees API, `timeouts.ts`), 1 history (`uniqueEmployeeId`),
  the same comment 4 times in `pim-add-employee-validation.spec.ts` (and its header), 5 unclear. tsc, eslint ok;
  Chromium 41/41; clean. Second pass (every spec read in full): 8 more fixed (a comment moved next to the check
  it explains, a made-up Id explained, a Q-12 reference made exact, login-submit basis rows, a why on every
  describe timeout, 3 reworded). Chromium 61/61 (whole suite); clean. TC-PIM-028's "Delete Selected" moved to
  `PIM_TEXTS.deleteSelected` (the last expected text written in a test); 3 browsers pass.
  File headers: one sentence on one line in all 11 specs (what, data or safety note, case ids; no basis), rule
  changed in CLAUDE.md. Chromium 61/61; clean.
  Admin titles: the actor is "Admin" (3 tests, TC-ADM-001..020, 022, 023 in the test-case document; TC-ADM-021 stays
  "Logged-out user"); CLAUDE.md title rule has the "Admin ..." example. Admin tests 3 browsers 10/10; clean.
  Feature renamed admin-users -> admin-user-management (the app's menu name): spec, exploration (+ screenshots
  folder), test cases, review report and every reference. Admin tests 3 browsers 10/10; clean.
- 2026-12-17: admin-user-management review fixes (all 4): `ownUsername` watches user saves, and in its teardown blocks one
  the page has not sent yet (it checks the username first, so "wait for a sent save" alone missed it in the first
  proof) and waits for one already sent; depends on `employeeFirstName`; `usersApi` comment; `testPassword()` always
  13 characters. Proved on 3 browsers (stop after Save: blocked; save held 5 s: waited, deleted). 3 browsers pass;
  clean (16 users, no `QA-`).
- 2026-12-17: `/review-tests admin-user-management` P0 (TC-ADM-001, 002, 005, 021): Approve after fixes (1 Medium: TC-ADM-001's
  own Save is not waited for by the `ownUsername` teardown, so a slow save could leave a `QA-` user; 3 Low: teardown
  order only by parameter order, `usersApi` comment, `testPassword()` can be under 7 characters). 20 of 20 broken
  expectations failed (one wrong break redone). 3 browsers 7/7 each; clean.

- 2026-12-17: `/write-ui-tests admin-user-management` P0: TC-ADM-001, 002, 005 (`tests/e2e/admin/admin-user-management.spec.ts`,
  "System Users" `@standard`, "Own system user" `@critical`), TC-ADM-021 (Admin, Add User, Edit User in
  `login-access.spec.ts`). New `SystemUsersPage`, `AddUserPage`, `AppToast` error toast, `admin-texts.ts`,
  `admin-api.ts` (`deleteQaUsers`: `DELETE /api/v2/admin/users` with `{ids}` works), `testPassword()`, fixtures
  `ownUsername` / `ownSystemUser`. First run (Chromium, then Firefox, WebKit): all pass; the "(first run)" steps
  (Save -> list, delete dialog, "Successfully Deleted") as expected. Clean-up check: no `QA-` user or employee.

- 2026-12-17: `/design-test-cases admin-user-management`: 23 rules, 4 invariants, 8 risks, Q-1..Q-9; 23 cases (add, edit,
  delete an own `QA-` user, own user protection, search and filters, sort, select all, Add User checks, logged-out
  access). TC-ADM-021 partly covered by TC-LOG-016 (the list page). Save flow per Darina: steps seen only in PIM or
  not at all are marked "(first run)". Common "own system user" precondition (own employee + ESS user, both deleted).

- 2026-12-17: `/explore-feature Admin > User Management` (4 charters, Chromium 1280x720, saves aborted with
  `page.route`): username search exact and case-insensitive; Add User username 5-40, unique ("Already exists", case
  and outer spaces ignored), Employee Name must be picked ("Invalid"); own user "Cannot be deleted" and not
  selectable; unknown user id shows an empty Edit User form. Spaces-only username search: 422 "Invalid Parameter",
  empty table, count "(15) Records Found" (3 of 3). Created nothing; 15 users before and after, none `QA-`.

- 2026-12-17: PIM P2 review fixes (all 3): TC-PIM-028 checks the Delete Selected text (case step 2 too); the
  `ownEmployee` comment no longer states an unproven cause; TC-PIM-026 uses one `const` per page button. The new
  check failed when broken; 3 browsers 25/25; clean.

- 2026-12-17: `/review-tests pim` P2 (9 cases + the wait and fixture changes): Approve after fixes (1 Medium:
  TC-PIM-028 Delete Selected only `toBeVisible`; 2 Low: fixture comment states an unproven cause, TC-PIM-026
  destructuring). 16 of 17 broken expectations failed; the 17th was a wrong break (it changed the button clicked).
  3 browsers 25/25; clean.

- 2026-12-17: `ownEmployee`: when Save gets no answer in 30 s, the fixture waits for the server's answer to the
  save (`POST /api/v2/pim/employees`, watched from before the click) before failing, so the teardown finds a slow
  save; fixture timeout `TIMEOUT.slowTest`. Proof: giving up 1 ms after Save -> "save answer: 200", employee
  deleted, nothing left. The control without the wait left nothing either (the save was not sent yet), so the
  cause of the earlier leftover is still not proven. 3 browsers 25/25; clean.

- 2026-12-17: `/write-ui-tests pim` P2: TC-PIM-004, 024, 026, 027, 028 (list), 009, 018 (Add Employee checks),
  013 (Cancel, `pim-add-employee`), 021 (profile). Probes: the row checkbox ticks with a click on
  `.oxd-checkbox-input` (no `force`); name hints show "Searching...." first. Flaky waits found and fixed with
  `TIMEOUT.response` (no expectation changed): Save shows messages only after the server's Employee Id check, and
  Username / Password changes wait for a server check (seen up to 3.2 s): `beforeEach` and TC-PIM-008, 009, 014,
  015, 016, 017, 018. First Firefox run under load: `ownEmployee` gave up after 30 s and one employee
  ("QA-mxrvmbdnn9tjz", made at 20:12) was left, probably saved after the teardown's search; deleted. 3 browsers
  25/25 (setup + 24); clean.

- 2026-12-17: PIM P1 review fixes (all 4): `ownEmployee` waits only for the profile URL (`commit`) or a field
  message; TC-PIM-014 checks the Status radio is visible; TC-PIM-003 step 4 (Id without its last digit -> "No
  Records Found", exact match); exploration and TC-PIM-028 notes without `force`. 3 browsers 16/16; clean.
- 2026-12-17: `/review-tests pim` P1 (13 cases): Approve after fixes (1 Medium, 3 Low). 14 of 14 broken
  expectations failed, including every "no message" check. WebKit: TC-PIM-003 failed in the `ownEmployee` setup
  (saved, but the profile still loading after 30 s; the teardown deleted it). No `QA-` employee left.
- 2026-12-17: `/write-ui-tests pim` P1: TC-PIM-002, 003, 007 (list), 005 (profile), 008, 010, 011, 012, 014, 015,
  016, 017, 019 (Add Employee checks, nothing saved except 012's own employee). Darina approved: "no message"
  checks come after a refused value (010, 011, 017 on one form); 019 types equal passwords first. Create Login
  Details turns on by clicking `.oxd-switch-input` (no `force`); a field's message is the nearest
  `.oxd-input-group`'s (the name fields share an outer group). Chromium, Firefox, WebKit 16/16 each.
- 2026-12-17: PIM review fixes (all 5): `employeeFirstName` fixture deletes in its teardown (proved: a test that
  timed out after saving left nothing), `deleteQaEmployees` checks its search and that the employee is gone,
  `ownEmployee` own timeout and shows the field message when Save is refused, TC-PIM-001 `slowTest`, case step 2
  merged. 3 browsers pass; one WebKit run missed the delete toast on a slow delete answer (not repeated in 2 runs).
- 2026-12-17: `/review-tests pim` P0: Change needed (1 High, 2 Medium, 2 Low). On the slow demo TC-PIM-001's
  `finally` clean-up ran out of test time twice: employees `QA-mxrqjt9k0ltlc` and `QA-mxrqrdqibs89r` were left and
  deleted by hand through the API; none left now. Every check failed on a broken expectation (4/4). Later the demo
  was overloaded (login page timeouts for old tests too).
- 2026-12-17: `/write-ui-tests pim` P0: TC-PIM-001, 006, 020. New `AddEmployeePage`, `EmployeeListPage`,
  `EmployeeProfilePage`, `ConfirmDialog`, `AppToast`, `ownEmployee` fixture, `pim-texts.ts`, `pim-api.ts`
  (`deleteQaEmployees`). First run: two parallel creations got the same pre-filled Employee Id "0780" ("Employee Id
  already exists"); tests now type their own 10-digit Id (`uniqueEmployeeId()`). Chromium, Firefox, WebKit 13/13
  each (PIM + access spec); API search finds no `QA-` employee afterwards.
- 2026-12-17: `/design-test-cases pim`: 30 rules, 3 invariants, 9 risks, Q-1..Q-8; 28 cases (add, find, edit,
  delete, Add Employee and login-details validation, logged-out access, paging, hints). TC-PIM-020 partly covered by
  TC-LOG-016 (Employee List only). Common "own employee" precondition (created and deleted per test).
- 2026-12-17: BUG-01 and BUG-02 (PIM, Low) added to `bug-reports.md` after a retest in Chromium and Firefox (both
  always). The demo had 384 employees by then (198 in the morning).
- 2026-12-17: `/explore-feature pim` (4 charters, 1280x720): list search is exact for Id, partial for name; sort
  and page reset on reload; Add limits 30 (names), 10 (Id, unique), username 5-40 unique, password 7-64 with a
  number; toasts "Successfully Updated", "Successfully Deleted", "Invalid Parameter", "No Records Found". One
  `QA-Pim-699719` employee created, edited, deleted with Darina's OK; API search finds no `QA-` employee afterwards.
- 2026-12-17: review 5 findings fixed: TC-LOG-023 reloads after Back (without a logout it now fails in all 3
  browsers; before, Firefox passed), the session describe uses `TIMEOUT.slowTest`. Spec: 3 passed on each browser.
- 2026-12-17: TC-LOG-022, 023, 024 automated in the new `tests/e2e/login/login-session.spec.ts` (`@critical`,
  `LOGGED_OUT` + own form login per test): logout to the empty login page and the session ended, Back after logout
  ends on the login page (waits for the final state, Q-12), return to PIM Employee List after a login. New
  `AppHeader.logoutItem` / `logout()`, `LoginPage.title`, `APP_PATHS.logout`, texts "Login" and "PIM". Whole
  suite 82/82 on Chromium, Firefox, WebKit (the saved-session tests unaffected by the logouts).

- 2026-12-17: login exploration updated (charters 5, 6): logout and Back after logout in 3 browsers with throwaway
  sessions (each from its own run of the login setup), return after login with Darina's login in the browser pane.
  Q-7 and Q-5 answered (seen); new Q-12 (Back briefly shows the logged-in page). Then `/design-test-cases login`:
  TC-LOG-022, 023 (P0 logout), 024 (P1 return after login) written in full and Ready (rules R-21..R-24), waiting
  for Darina's review; summary and matrix corrected (20 covered, not 12). P0 is now 3 of 5 automated.

- 2026-12-17: `/test-report` second review, all 9 findings fixed: `run-summary.mjs` prints the run's result ("Run
  result: failed - flaky tests count as failures" in Nightly), the commit and the run's page of CI results; a flaky
  test in a `--fail-on-flaky-tests` run is Act; trend metrics compare with the report a week older (no Watch from
  several reports a day); one report per run (checked by run link / start time); `ci` alone takes the newest
  finished run; `gh` without `-R`; only PR gate, Main gate and Nightly can be reported. New report layout at
  Darina's request: 1. the run (data only), 2. analysis (failures explained, metrics, what the data shows,
  actions), 3. test cases and bugs. Reports -2 and -3 rewritten in it (statuses per the new trend rule).

- 2026-12-17: third test report `test-report/reports/2026-12-17-3.md` on CI Main gate #2 (first Main gate report):
  24/24 on Chromium in 25 s, no flaky, no metric to act on; cases flat for 3 reports (Watch). Downloaded with the
  updated `/test-report` step (`gh` in the Terminal panel).

- 2026-12-17: second test report `test-report/reports/2026-12-17-2.md` on CI Nightly #2 (first CI report): 72/72 on
  3 browsers with retries, no flaky, no metric to act on; cases flat since the baseline (Watch). Results downloaded
  with `gh` (installed and signed in by Darina) from the app's Terminal panel: Claude's own shell cannot see the
  `gh` login (stored in the Windows credential store). `/test-report` step 1 now says so (run `gh` in the Terminal
  panel, full path if `gh` is not found, `-R` with the repo).

- 2026-12-17: GitHub variables and secrets added by Darina. Nightly #1 (old commit `f6f1d07`) failed: the starter
  login locator `input[type="email"]` does not exist in OrangeHRM. After the push of `d2554e6`: Main gate #2
  25/25 (setup logged in, so the secrets work), Known bugs #2 ok, Nightly #2 73/73 on 3 browsers, no flaky.

- 2026-12-17: `scripts/wait-for-app.ts` loads `.env` itself when the file is there (a variable already set wins, as
  in CI), so plain `node scripts/wait-for-app.ts` works locally. GitHub still needs the variables `FE_BASE_URL`,
  `LOGIN_PATH` and the secrets `TEST_USER_EMAIL`, `TEST_USER_PASSWORD` (Darina adds them in the repo settings).

- 2026-12-17: `/test-report` reviewed, all 10 findings fixed: a failed setup / nothing run is now "Tests run: Act"
  (summary headline "no tests ran"); flaky `n/a` for runs without retries (local); the summary shows the command
  and "partial run"; P0/P1 counted per Ready case (`P0 3/3 (+2 Blocked)`); comparison rules (same kind of run for
  run metrics, report order by date then number); CI evidence and the no-`gh` path; "ask to rerun". Found while
  retesting: a byte-order mark hid the first case of a test-case file; fixed. Baseline report brought in line.

- 2026-12-17: `/test-report` skill added (`.claude/skills/test-report/`, metrics in `references/metrics.md` adapted
  from `.agents` qa-metrics; CLAUDE.md step 6, README). The 3 workflows now upload `run-results/` with the HTML
  report, so a CI run can be reported on (`/test-report ci <run-id>`, needs `gh`). First report written: baseline.

- 2026-12-17: run summary added: JSON reporter (`run-results/`), `scripts/run-summary.mjs` (per browser, failed with
  the first error line, flaky, slowest 5, test cases automated by priority, report link), a "Test summary" step in
  PR gate (one JSON per run), Main gate and Nightly. Local check: 73/73 on 3 browsers and the summary printed; a
  deliberately broken check showed under "Failed", file restored. The GitHub run page is checked after the next push.

- 2026-12-17: Docker checked: `npm run docker:build` + `npm run docker:test` run the whole suite in the CI image
  (Playwright v1.63.0-noble). 68/73 on the first run (Firefox: 1 short DNS failure `NS_ERROR_UNKNOWN_HOST`, 4 slow
  blank-page loads); the Firefox rerun passed 25/25.

- 2026-12-17: file names checked against best practices: they follow them; `login-page.spec.ts` keeps its name
  (a rename to `login-page-layout.spec.ts` was tried and reverted by Darina).

- 2026-12-17: `/review-tests login` P2: Approve (2 Low: TC-LOG-029 failure message, import order); every check
  failed on a broken expectation (10/10). Both Low findings fixed and rerun.

- 2026-12-17: `/write-ui-tests login` P2: TC-LOG-004, 005 (`login-validation`), 010, 011 (`login-submit`), 020
  (`login-reset-password`), new `login-page.spec.ts` `@standard` (006, 028, 029); `LoginPage.socialLinks`. All pass on
  3 browsers (Firefox after a rerun: 4 older tests met the blank-page slow render).

- 2026-12-17: `/review-tests` (uncommitted, review 3): Approve after fixes (1 Medium, 2 Low: `auth.setup.ts` own
  locator and copies of the path / empty session; `watchLoginRequest()` treats every error as "not sent"), all 3
  fixed and proven; new finding 4 (setup had the default 30 s test time for three 30 s waits) fixed too:
  `setup.setTimeout(TIMEOUT.test)` (`reviews/login-2026-12-17-3.md`).

- 2026-12-17: login specs made easier to read: `LOGGED_OUT` (`helpers/session.ts`), `UNKNOWN_USER`
  (`helpers/test-data.ts`), `watchLoginRequest()` (`helpers/login-network.ts`, proven to catch a real POST);
  TC-LOG-016 page names capitalised. Assertions unchanged; 17 login tests pass on 3 browsers (WebKit after a rerun,
  see "Flakiness": demo language switched to Chinese mid-run).

- 2026-12-17: `/review-tests login` P1: Approve, no findings; every check failed on a broken expectation (10/10).
- 2026-12-17: `/write-ui-tests login` P1: new `login-validation.spec.ts`, `login-reset-password.spec.ts`; extended
  `login-submit.spec.ts` (TC-LOG-009), `login-access.spec.ts` (TC-LOG-017, "Access with a session" TC-LOG-015);
  new `ResetPasswordPage` + fixture, `BasePage.fieldMessage()`.
- 2026-12-17: POM check against Playwright docs and SSW rules: structure matches; `LoginPage.errorAlert` now by
  `role="alert"`, `open()` waits for the form (spec `beforeEach` wait removed). 3 browsers pass.
- 2026-12-17: `/review-tests login` P0: Approve after fixes (3 Medium, 2 Low), all fixed and rerun on 3 browsers;
  new `src/ui/helpers/app-paths.ts`.
- 2026-12-17: `/write-ui-tests login` P0: `login-submit.spec.ts` (TC-LOG-014, 008), `login-access.spec.ts`
  (TC-LOG-016, 4 URLs); new `AppHeader` component + fixture, `login-texts.ts`. Q-10 answered: a new login does not
  end the saved session.
- 2026-12-17: `/design-test-cases login`: 29 cases (P0 5, P1 12, P2 12; 27 UI, 2 Manual), 9 Blocked by Q-2..Q-11.
- 2026-12-17: area codes added to `design-test-cases/references/test-case-template.md` (LOG, USR + 11 modules).
- 2026-12-17: login, logged-in side with the refreshed saved session: lands on `/web/index.php/dashboard/index`;
  `auth.setup.ts` now waits for that URL and `.oxd-userdropdown-name`. Logout not clicked.
- 2026-12-17: `/explore-feature login` (logged out): field rules, "Required" messages, Reset Password page,
  logged-out redirects, wrong login with fake `QA-` values ("Invalid credentials", approved by Darina). Not explored:
  successful login, logout (empty saved session).
- 2026-12-17: app chosen: OrangeHRM public demo. Filled in "Project", "Test accounts", shared-state and locator
  notes from the live login page; `.env.example` and the `LoginPage` locators updated.

- 2026-12-17: project created (skills explore-feature, design-test-cases, write-ui-tests, review-tests,
  report-bug; CI and Docker for UI tests). Not committed.

## Project

| | |
|---|---|
| App | OrangeHRM OS 5.9.1 (open-source HR management: employees, leave, time, recruitment ...) |
| Test environment (FE) | `https://opensource-demo.orangehrmlive.com` (the vendor's public demo, meant for trying the app; not a production system) |
| Login page | `/web/index.php/auth/login` (form posts to `/web/index.php/auth/validate`, hidden `_token` CSRF field) |
| Product specification | none (OrangeHRM user guide online; app behaviour is confirmed only by exploration) |
| UI library | OrangeHRM "OXD" Vue components (`oxd-input`, `oxd-button`, ...); `data-testid`: no |
| Dev team contact | none (public open-source demo); bug reports stay in `bug-reports.md`. Upstream: OrangeHRM GitHub issues, only if Darina decides to report there |

## Test accounts and shared state

| Account | Env vars | Role / plan | Used for |
|---|---|---|---|
| Main test user | `TEST_USER_EMAIL` (holds the **username**, the app has no email login), `TEST_USER_PASSWORD` | Admin (demo account shown on the login page) | saved session `playwright/.auth/user.json` |

- The demo is **public and shared**: anyone on the internet logs in with the same Admin account and changes data at
  the same time. Tests must not depend on data they did not create (find their own `QA-...` items by name), and
  must not change or delete anyone else's records. How often the demo data is reset: unknown (not confirmed).
  Seen 2026-12-17: someone had renamed the Admin user's display name ("Rusnhi mane"): never assert on it.
- Logout ends the session it is done in (API 401 afterwards) and no other session of the user (checked
  2026-12-17): a logout test must log in on its own (fresh context, like `auth.setup.ts`), never with `user.json`.
  After logout, Back shows the logged-in page for a moment in Chromium and Firefox (Q-12): wait for the login page.
- Shared state that tests change (profile, settings ...) and the lock name each one uses (`src/utils/account-lock.ts`):
  <none yet>. The lock only protects against our own parallel tests, not against other demo users.

## Test data and clean-up check

- Every item a test creates is named `QA-...` (`uniqueName()` in `src/ui/helpers/test-data.ts`) and deleted after
  the test (fixture or `finally`).
- Clean-up check (how to confirm the accounts are clean after a run): <none yet - check by hand in the app; add a
  script `npm run check:data` when the app allows it, and enable its step in `.github/workflows/nightly.yml`>.
  PIM, used in exploration: `GET /web/index.php/api/v2/pim/employees?nameOrId=QA-&includeEmployees=currentAndPast`
  with the saved session must return `meta.total` 0 for our own `QA-` prefixes (other demo users may use `QA` too).

## CI and tags

- Risk tags on every top-level describe: `@critical`, `@standard`, `@slow`. `@known-bug` only for dev-confirmed bugs.
- Workflows: PR gate, Main gate, Nightly (by hand), Known bugs (not blocking). See README.

## Flakiness

Seen 2026-12-17: the login page did not render its form within 30 s twice (once in exploration, once for a whole
Chromium run: all 6 login tests failed on that wait while Firefox/WebKit passed; the rerun passed). Expect it: a public demo can be slow or busy, and other users change data mid-run. Check
`node scripts/wait-for-app.ts` before calling a failure a bug.

Seen 2026-12-17: during one WebKit run the whole demo UI was in Chinese, logged out too ("Required" read 需要, the
Dashboard title 儀表板): another demo user had changed the system language (Admin > Configuration > Localization
probably; not checked). 3 text checks failed; minutes later the UI was English again and the rerun passed. A
failure whose "Received" text is in another language is this shared setting, not a bug: rerun, never change the
expected text. Do not change the language back ourselves (it is someone else's change on the shared demo).

Seen 2026-12-17 (PIM): Add Employee field messages depend on the server. Save shows no message until the Employee
Id check (`/core/validation/unique`) answers; Username and Password changes wait for a server check
(`POST /auth/public/validation/password`). 1.5-3.2 s alone, over 5 s with 8 workers: such checks wait
`TIMEOUT.response`. Under the same load the Add Employee save itself took over 30 s (`ownEmployee` setup failed;
the rerun passed).

## UI locator rules

- No visible-text locators. Preference: `data-testid` -> `name`/`type`/`href`/`role`/`aria-*` -> component-library
  classes -> structure -> XPath on test data -> position (with a comment).
- No `data-testid`. Login form (seen 2026-12-17): `input[name="username"]`, `input[name="password"]`,
  `form button[type="submit"]`. Inputs and buttons carry OXD classes (`.oxd-input`, `.oxd-button`); the login button
  also has `.orangehrm-login-button`.
- Form-level error (e.g. "Invalid credentials"): `[role="alert"]` inside its area (login: `.orangehrm-login-error`);
  prefer it to the `.oxd-alert` classes.
- Page objects wait for their page in `open()` with `locator.waitFor({ timeout: TIMEOUT.page })` (a wait, not an
  `expect`; no assertions in page objects).
- Field errors: `.oxd-input-group__message` inside the field's `.oxd-input-group`; the input gets `oxd-input--error`.
- The Vue app renders after `domcontentloaded`: wait for an element, not for the load event.
- Logged out, every protected page redirects to `/web/index.php/auth/login`; the API answers 401 "Session expired".
- Logged in: top bar `.oxd-topbar-header`, page title `.oxd-topbar-header-breadcrumb-module`, user menu
  `.oxd-userdropdown-tab` -> `.oxd-dropdown-menu` with `.oxd-userdropdown-link[href=...]` (Logout
  `/web/index.php/auth/logout`). Main menu items: `.oxd-main-menu .oxd-main-menu-item[href="..."]`.
- Saved session: one session cookie `orangehrm`; the same `user.json` works in several browsers at once.
- Toasts: `.oxd-toast` (`--success`, `--error`, `--info`), title `.oxd-text--toast-title`, text
  `.oxd-text--toast-message`; they close by themselves. Confirm dialog: `.oxd-dialog-sheet`, cancel
  `button.oxd-button--ghost`, confirm `button.oxd-button--label-danger`.
- Tables: rows `.oxd-table-body .oxd-table-card`, cells `.oxd-table-cell`, row actions
  `.oxd-table-cell-actions button` (pencil, trash), count `.orangehrm-horizontal-padding .oxd-text--span`,
  pagination `nav[aria-label="Pagination Navigation"]`. Below ~1000 px width tables become cards and filters hide:
  tests run at 1280x720. Filter inputs have no `name` (by position in `.oxd-table-filter .oxd-grid-item`).
- Top-bar tabs of a module have `href="#"` (by position); profile tabs are real links
  (`.orangehrm-tabs-item[href=...]`). Field messages appear ~1 s after Save: assert with waiting `expect`.
- PIM data is shared and grows (198 -> 210 employees in 15 min): never assert totals or other people's rows.
- Admin > User Management differs from PIM: its filter Reset is `button.oxd-button--ghost` (`type="button"`, not
  `reset`), and row actions are trash then pencil: pick them by icon (`button:has(.bi-trash)`,
  `button:has(.bi-pencil-fill)`), not by position. Our own user "Admin" (id 1, employee empNumber 7) is the shared
  login: never edit, disable or delete it. Clean-up check for users: `GET /web/index.php/api/v2/admin/users?limit=200`
  -> no `userName` starting with `QA-`.

## Bugs (tests assert the correct behaviour and fail until fixed)

See `bug-reports.md`.

## Open questions for the dev team (not tested)

See `bug-reports.md` "Open questions".

## Confirmed by design (do not report)

<behaviour the dev team confirmed as intended, with the date and the test it changed>

# QA Project Context

## Current status (short; update after every finished task, details go to the status log below)

- App under test: OrangeHRM OS 5.9.1 public demo (see "Project"). Login page checked live (fields, classes);
  not logged in yet. To do by Darina: `.env` and the GitHub variables/secrets (README "CI").
- Login explored (`explorations/login.md`): logged out, wrong login, logged-in landing and user menu. Not explored:
  logout, session expiry, redirect back after login. Saved session works; `auth.setup.ts` waits for the dashboard.
  Open questions Q-1..Q-6 in the exploration document. Area codes for the 12 modules are in the test-case template.
  Login test cases approved (`test-cases/login.md`, TC-LOG-001..029, 9 Blocked). P0 automated: TC-LOG-008, 014, 016
  in `tests/e2e/login/`, reviewed and all 5 findings fixed (`reviews/login-2026-12-17.md`). P1 automated too:
  TC-LOG-001, 002, 003, 007, 009, 015, 017, 018, 019 (17 login tests incl. setup, pass on 3 browsers).
  P1 reviewed: Approve, no findings (`reviews/login-2026-12-17-2.md`). Readability helpers added (`LOGGED_OUT`,
  `UNKNOWN_USER`, `watchLoginRequest`); test-title style kept as is. Review 3: all 4 findings fixed (setup now has
  `TIMEOUT.test`). P2 automated too: TC-LOG-004, 005, 006, 010, 011, 020, 028, 029 (new `login-page.spec.ts`
  `@standard`); 20 of 29 cases covered, the other 9 Blocked. P2 reviewed: Approve, both Low findings fixed
  (`reviews/login-2026-12-17-4.md`). Test summary on the CI run page (`scripts/run-summary.mjs`,
  `npm run report:summary`); not yet seen in GitHub. `/test-report` skill added (step 6); first report
  `test-report/reports/2026-12-17.md` (baseline: 72/72 on 3 browsers, all Ready P0/P1 automated, 9 Blocked);
  skill reviewed, all 10 findings fixed. Next:
  the next feature (or answers to Q-2..Q-11 for the Blocked cases).

## Status log (newest first)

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
- Logging out may end the server session behind the saved session (not checked yet): a logout test should log in
  on its own, not use the shared `user.json`.
- Shared state that tests change (profile, settings ...) and the lock name each one uses (`src/utils/account-lock.ts`):
  <none yet>. The lock only protects against our own parallel tests, not against other demo users.

## Test data and clean-up check

- Every item a test creates is named `QA-...` (`uniqueName()` in `src/ui/helpers/test-data.ts`) and deleted after
  the test (fixture or `finally`).
- Clean-up check (how to confirm the accounts are clean after a run): <none yet - check by hand in the app; add a
  script `npm run check:data` when the app allows it, and enable its step in `.github/workflows/nightly.yml`>.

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
- <more app-specific notes after exploring: dialogs, toasts, tables, ids that change on every render>

## Bugs (tests assert the correct behaviour and fail until fixed)

See `bug-reports.md`.

## Open questions for the dev team (not tested)

See `bug-reports.md` "Open questions".

## Confirmed by design (do not report)

<behaviour the dev team confirmed as intended, with the date and the test it changed>

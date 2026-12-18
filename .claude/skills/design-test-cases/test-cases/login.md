# Test cases: Login

- Date: 2026-12-17   Based on: explorations/login.md (2026-12-17, updated with charters 5 and 6), product spec
  (none), bug-reports.md (empty)
- Status: Approved by the QA engineer 2026-12-17 (the Ready cases; Blocked ones wait for their questions). Update
  2026-12-17: TC-LOG-022, 023, 024 written in full after the logout exploration (Q-5, Q-7 answered), approved by the QA
  engineer and automated; new Q-12.

## Summary
| | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| UI | 5 | 10 | 12 | 27 |
| Manual | 0 | 2 | 0 | 2 |
| Total | 5 | 12 | 12 | 29 |

Covered: 23 (TC-LOG-001 to 011, 014 to 020, 022 to 024, 028, 029)   Partly: 0   Missing: 6 (all Blocked)
Blocked: 6 (TC-LOG-012, 013, 021, 025, 026, 027)

## Rules
| ID | Rule | Source |
|---|---|---|
| R-1 | Login with an empty Username shows "Required" under Username | seen #4 |
| R-2 | Login with an empty Password shows "Required" under Password | seen #4, #5 |
| R-3 | An empty or incomplete form is not sent to the server | seen #4, #5, #6 |
| R-4 | A Username of only spaces counts as empty | seen #6 |
| R-5 | A field's "Required" goes away when the field gets a value and comes back when it is cleared | seen #7 |
| R-6 | Enter in a field submits the form | seen #6 |
| R-7 | A wrong username/password keeps the user on the login page with the alert "Invalid credentials" | seen #15 |
| R-8 | After a failed login both fields are empty | seen #15 |
| R-9 | The "Invalid credentials" alert is gone after a reload | seen #17 |
| R-10 | A 303-character username gets the same "Invalid credentials" (no length message) | seen #18 |
| R-11 | Valid credentials take the user to `/web/index.php/dashboard/index` with the top bar, title "Dashboard" and user menu | seen #20, `auth.setup.ts` run 2026-12-17 |
| R-12 | A logged-in user who opens `/web/index.php/auth/login` or `/` is taken to the dashboard | seen #20 |
| R-13 | A logged-out user who opens a protected page or `/` is taken to `/web/index.php/auth/login` | seen #11 |
| R-14 | "Forgot your password?" opens `/web/index.php/auth/requestPasswordResetCode` with the title "Reset Password" | seen #10 |
| R-15 | Reset Password with an empty Username shows "Required" | seen #10 |
| R-16 | Cancel on Reset Password goes back to the login page | seen #10 |
| R-17 | The Password field hides what is typed (`type="password"`) | seen #2 |
| R-18 | The Username field has the focus when the login page opens | seen (Flows "Empty submit" 1) |
| R-19 | The footer links to OrangeHRM on LinkedIn, Facebook, Twitter and YouTube, in a new tab | seen #1 (DOM) |
| R-20 | At 375 px width the fields and Login button are fully visible | seen #13 |
| R-21 | Logout (user menu) takes the user to `/web/index.php/auth/login`: title "Login", both fields empty, no alert | seen #24 (3 browsers; Q-7 answered) |
| R-22 | After a login the user returns to the protected page they first opened (seen with `/web/index.php/pim/viewEmployeeList`) | seen #30 (Q-5 answered) |
| R-23 | After logout the session is ended: a protected page opens the login page again | seen #25 |
| R-24 | After logout, Back ends on the login page without the top bar (which page Back opens first differs per browser) | seen #28, #29 |

## Invariants
| ID | Must always hold | Source |
|---|---|---|
| INV-1 | A logged-out user never sees a protected page (no top bar `.oxd-topbar-header`) | seen #11, #12, #25; after logout + Back the browser shows its kept copy for a moment (Q-12) |
| INV-2 | A failed login never logs the user in | seen #15 |
| INV-3 | Tests never assert on the logged-in user's display name or other demo data they did not create | qa-project-context (shared demo) |

## Risks
| Risk | Impact | Probability | Score | Source | Handled by |
|---|---|---|---|---|---|
| Login with valid credentials breaks (every test depends on it) | 5 | 2 | 10 | R-11 | TC-LOG-014 |
| A logged-out user reaches a protected page | 5 | 2 | 10 | R-13 | TC-LOG-016, 017 |
| A wrong login logs the user in (Q-1 was one unexplained case) | 5 | 1 | 5 | R-7, Q-1 | TC-LOG-008 |
| A logout test ends the shared saved session and breaks parallel tests | 4 | 1 | 4 | seen #26: logout ends only its own session | TC-LOG-022, 023, 024: own login in a fresh context anyway |
| Logout leaves the session usable (someone at the same computer goes on as the user) | 5 | 2 | 10 | R-21, R-23 | TC-LOG-022, 023 |
| A test checks right after Back and sees the kept logged-in page (Chromium, Firefox) | 3 | 4 | 12 | seen #28, Q-12 | TC-LOG-023: wait for the login page |
| Wrong-password tries lock the shared Admin account | 5 | 2 | 10 | Q-8 | wrong logins use `QA-` usernames only; TC-LOG-013 manual |
| A new login of the same user ends older sessions (setup + TC-LOG-014 in parallel) | 4 | 1 | 4 | Q-10 (answered: no) | - |
| Demo is slow or does not answer | 3 | 5 | 15 | #14, #19 | not a case: `TIMEOUT.page`, `wait-for-app.ts` before calling a failure a bug |
| Other demo users change shared data | 3 | 5 | 15 | qa-project-context | INV-3: no assertions on the user name |

## Questions
| ID | Question | Blocks |
|---|---|---|
| Q-1 | An MCP browser ended logged in after an empty submit; not reproduced (3/3). Was it already logged in? | - (watch) |
| Q-2 | Is it intended that "Invalid credentials" stays while the user types new values? | TC-LOG-012 |
| Q-3 | "Forgot your password?" is not reachable with Tab. Intended? | TC-LOG-025 |
| Q-4 | Login fields have no accessible name (labels not linked). Intended? | TC-LOG-026 |
| Q-5 | After login, does the user return to the protected page they first opened? Answered 2026-12-17 (seen #30): yes | - |
| Q-6 | The user menu does not close with Escape. Intended? | TC-LOG-027 |
| Q-7 | What exactly happens on Logout (URL, page shown, Back button)? Answered 2026-12-17 (seen #24-#29): login page with empty fields, session ended, Back ends on the login page | - |
| Q-8 | Does a wrong password for an existing username give the same message, and does the account lock after several tries? | TC-LOG-013 |
| Q-9 | What does the user see when the login request fails (server error, no connection)? | - (a case when answered) |
| Q-10 | Does a new login of the same user end its older sessions? Answered 2026-12-17 (seen): no, the saved session stays logged in | - |
| Q-11 | What does Reset Password show for a username, and does it send an email? | TC-LOG-021 |
| Q-12 | After logout, Back shows the logged-in page (top bar with the user's name and photo, menu) for a moment in Chromium and Firefox before the login page. Intended, or should the pages not be kept by the browser (e.g. `Cache-Control: no-store`)? | - (a case when answered) |

## Coverage matrix
| Rule | TC | Scenario | Category | Priority | Level | Existing test |
|---|---|---|---|---|---|---|
| R-1, R-2, R-3 | TC-LOG-001 | Empty Username and Password | Negative | P1 | UI | covered: `login/login-validation.spec.ts` |
| R-2, R-3 | TC-LOG-002 | Username only | Negative | P1 | UI | covered: `login/login-validation.spec.ts` |
| R-4 | TC-LOG-003 | Spaces-only Username | Boundary | P1 | UI | covered: `login/login-validation.spec.ts` |
| R-5 | TC-LOG-004 | "Required" goes and comes back | State | P2 | UI | covered: `login/login-validation.spec.ts` |
| R-6 | TC-LOG-005 | Submit with Enter | Happy path | P2 | UI | covered: `login/login-validation.spec.ts` |
| R-18 | TC-LOG-006 | Focus on Username on load | Accessibility | P2 | UI | covered: `login/login-page.spec.ts` |
| R-17 | TC-LOG-007 | Password is masked | Happy path | P1 | UI | covered: `login/login-validation.spec.ts` |
| R-7, INV-2 | TC-LOG-008 | Unknown username + wrong password | Negative | P0 | UI | covered: `login/login-submit.spec.ts` |
| R-8 | TC-LOG-009 | Fields empty after a failed login | State | P1 | UI | covered: `login/login-submit.spec.ts` |
| R-9 | TC-LOG-010 | Alert gone after reload | State | P2 | UI | covered: `login/login-submit.spec.ts` |
| R-10 | TC-LOG-011 | 303-character username | Boundary | P2 | UI | covered: `login/login-submit.spec.ts` |
| R-7 (Q-2) | TC-LOG-012 | Alert while typing new values | State | P2 | UI | missing (Blocked) |
| R-7 (Q-8) | TC-LOG-013 | Wrong password for an existing user | Negative | P1 | Manual | missing (Blocked) |
| R-11 | TC-LOG-014 | Valid credentials | Happy path | P0 | UI | covered: `login/login-submit.spec.ts` |
| R-12 | TC-LOG-015 | Logged-in user opens the login page / root | Permissions | P1 | UI | covered: `login/login-access.spec.ts` |
| R-13, INV-1 | TC-LOG-016 | Logged-out user opens protected pages | Permissions | P0 | UI | covered: `login/login-access.spec.ts` |
| R-13 | TC-LOG-017 | Logged-out user opens the site root | Permissions | P1 | UI | covered: `login/login-access.spec.ts` |
| R-14 | TC-LOG-018 | Open Reset Password | Happy path | P1 | UI | covered: `login/login-reset-password.spec.ts` |
| R-15 | TC-LOG-019 | Reset Password with empty Username | Negative | P1 | UI | covered: `login/login-reset-password.spec.ts` |
| R-16 | TC-LOG-020 | Cancel on Reset Password | Happy path | P2 | UI | covered: `login/login-reset-password.spec.ts` |
| (Q-11) | TC-LOG-021 | Reset Password with a username | Happy path | P1 | Manual | missing (Blocked) |
| R-21, R-23, INV-1 | TC-LOG-022 | Logout, then a protected page | Happy path | P0 | UI | covered: `login/login-session.spec.ts` |
| R-24, INV-1 | TC-LOG-023 | Back after logout | State | P0 | UI | covered: `login/login-session.spec.ts` |
| R-22 | TC-LOG-024 | Back to the first page after login | State | P1 | UI | covered: `login/login-session.spec.ts` |
| (Q-3) | TC-LOG-025 | Tab to "Forgot your password?" | Accessibility | P2 | UI | missing (Blocked) |
| (Q-4) | TC-LOG-026 | Field accessible names | Accessibility | P2 | UI | missing (Blocked) |
| (Q-6) | TC-LOG-027 | Escape closes the user menu | Accessibility | P2 | UI | missing (Blocked) |
| R-19 | TC-LOG-028 | Footer social links | Happy path | P2 | UI | covered: `login/login-page.spec.ts` |
| R-20 | TC-LOG-029 | Phone width | Boundary | P2 | UI | covered: `login/login-page.spec.ts` |

## Test cases

Common preconditions: logged out = a fresh browser context without the saved session; logged in = the saved session
`playwright/.auth/user.json`. Login page = `/web/index.php/auth/login`. Locators from explorations/login.md.
Tags: login and session cases go in a `@critical` describe; P2 accessibility, links and layout cases in a `@standard`
describe.

### Login form: validation

### TC-LOG-001 - User sees "Required" under both fields when logging in with empty fields
- Priority: P1   Level: UI   Category: Negative   Tag: @critical
- Rule: R-1, R-2, R-3 (seen: #4)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User sees "Required" under both fields when logging in with empty fields"
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click LOGIN with both fields empty | Under Username: "Required" |
| 2 | Look under Password | "Required" |
| 3 | Look at the URL | Still `/web/index.php/auth/login` |
| 4 | Look at the requests | No POST to `/web/index.php/auth/validate` |

- Notes: messages `form .oxd-input-group:has(input[name="username"]) .oxd-input-group__message` (same for password);
  step 4 is a request check because the UI cannot show that nothing reached the server (watch for `TIMEOUT.noRequest`).

### TC-LOG-002 - User sees "Required" only under Password when only the username is filled
- Priority: P1   Level: UI   Category: Negative   Tag: @critical
- Rule: R-2, R-3 (seen: #5)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User sees "Required" only under Password when only the username is filled"
- Preconditions: logged out; on the login page.
- Test data: Username `QA-user`, Password empty

| # | Action | Expected result |
|---|---|---|
| 1 | Type `QA-user` in Username, click LOGIN | Under Password: "Required" |
| 2 | Look under Username | No message |
| 3 | Look at the URL | Still `/web/index.php/auth/login` |

### TC-LOG-003 - User sees "Required" under Username when it contains only spaces
- Priority: P1   Level: UI   Category: Boundary   Tag: @critical
- Rule: R-4 (seen: #6)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User sees "Required" under Username when it contains only spaces"
- Preconditions: logged out; on the login page.
- Test data: Username = 3 spaces, Password empty

| # | Action | Expected result |
|---|---|---|
| 1 | Type 3 spaces in Username, click LOGIN | Under Username: "Required" |
| 2 | Look at the URL | Still `/web/index.php/auth/login` |

### TC-LOG-004 - User's "Required" message goes away when they type and comes back when they clear the field
- Priority: P2   Level: UI   Category: State   Tag: @critical
- Rule: R-5 (seen: #7)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User's "Required" message goes away when they type and comes back when they clear the field"
- Preconditions: logged out; on the login page.
- Test data: Username `Q`

| # | Action | Expected result |
|---|---|---|
| 1 | Click LOGIN with both fields empty | Under Username: "Required" |
| 2 | Type `Q` in Username | No message under Username |
| 3 | Look under Password | "Required" |
| 4 | Clear Username | Under Username: "Required" |

### TC-LOG-005 - User can submit the login form with Enter
- Priority: P2   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-6 (seen: #6)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User can submit the login form with Enter"
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click into Username, press Enter | Under Username: "Required" (the form was submitted) |

### TC-LOG-006 - User can type the username right away when the login page opens
- Priority: P2   Level: UI   Category: Accessibility   Tag: @standard
- Rule: R-18 (seen: Flows "Empty submit" 1)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-page.spec.ts` "User can type the username right away when the login page opens"
- Preconditions: logged out.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Open the login page | `input[name="username"]` has the focus |

### TC-LOG-007 - User's password is hidden while typing
- Priority: P1   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-17 (seen: #2)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-validation.spec.ts` "User's password is hidden while typing"
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Look at the Password field | Attribute `type="password"` |

### Login: wrong credentials

### TC-LOG-008 - User cannot log in with an unknown username and sees "Invalid credentials"
- Priority: P0   Level: UI   Category: Negative   Tag: @critical
- Rule: R-7, INV-2 (seen: #15)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-submit.spec.ts` "User cannot log in with an unknown username and sees "Invalid credentials""
- Preconditions: logged out; on the login page.
- Test data: Username `QA-not-a-user`, Password `QA-not-a-password`

| # | Action | Expected result |
|---|---|---|
| 1 | Type the username and password, click LOGIN | Alert above the form: "Invalid credentials" |
| 2 | Look at the URL | `/web/index.php/auth/login` |
| 3 | Look for the top bar | No `.oxd-topbar-header` on the page |

- Notes: alert `.oxd-alert--error .oxd-alert-content-text`; the answer took 2-5 s (wait with `TIMEOUT.response`).
  Never use the real Admin username with a wrong password (shared account, Q-8).

### TC-LOG-009 - User sees both login fields empty after a failed login
- Priority: P1   Level: UI   Category: State   Tag: @critical
- Rule: R-8 (seen: #15)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-submit.spec.ts` "User sees both login fields empty after a failed login"
- Preconditions: logged out; on the login page.
- Test data: as TC-LOG-008

| # | Action | Expected result |
|---|---|---|
| 1 | Log in with the test data | Alert "Invalid credentials" |
| 2 | Look at Username | Value is empty |
| 3 | Look at Password | Value is empty |

### TC-LOG-010 - User no longer sees "Invalid credentials" after reloading the login page
- Priority: P2   Level: UI   Category: State   Tag: @critical
- Rule: R-9 (seen: #17)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-submit.spec.ts` "User no longer sees "Invalid credentials" after reloading the login page"
- Preconditions: logged out; on the login page.
- Test data: as TC-LOG-008

| # | Action | Expected result |
|---|---|---|
| 1 | Log in with the test data | Alert "Invalid credentials" |
| 2 | Reload the page | No `.oxd-alert--error` on the page |

### TC-LOG-011 - User with a 303-character username sees "Invalid credentials"
- Priority: P2   Level: UI   Category: Boundary   Tag: @critical
- Rule: R-10 (seen: #18)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-submit.spec.ts` "User with a 303-character username sees "Invalid credentials""
- Preconditions: logged out; on the login page.
- Test data: Username `QA-` + 300 x `x` (303 characters), Password `QA-not-a-password`

| # | Action | Expected result |
|---|---|---|
| 1 | Type the username and password, click LOGIN | Alert above the form: "Invalid credentials" |
| 2 | Look under Username | No message |

### TC-LOG-012 - User sees what happens to "Invalid credentials" while typing new values
- Priority: P2   Level: UI   Category: State   Tag: @critical
- Rule: R-7 (seen: #16; intended? Q-2)
- Status: Blocked (Q-2)
- Existing test: missing
- Preconditions: logged out; on the login page.
- Test data: as TC-LOG-008, then Username `QA-x`

| # | Action | Expected result |
|---|---|---|
| 1 | Log in with the test data | Alert "Invalid credentials" |
| 2 | Type `QA-x` in Username | Depends on Q-2 (today the alert stays) |

### TC-LOG-013 - User cannot log in with a wrong password for an existing username
- Priority: P1   Level: Manual   Category: Negative   Tag: -
- Rule: R-7 (Q-8)
- Status: Blocked (Q-8)
- Existing test: missing
- Preconditions: logged out; a username that exists and is not the shared Admin (none yet).
- Test data: an own test user (to be created) and a wrong password

| # | Action | Expected result |
|---|---|---|
| 1 | Log in with the existing username and a wrong password | Depends on Q-8 (same "Invalid credentials" as TC-LOG-008?) |

- Notes: Manual until an own test user exists: wrong tries on the shared Admin could lock it for everyone.

### Login: valid credentials and session

### TC-LOG-014 - User logs in successfully with valid credentials
- Priority: P0   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-11 (seen: #20, `auth.setup.ts` run)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-submit.spec.ts` "User logs in successfully with valid credentials"
  (`tests/e2e/auth.setup.ts` logs in too, as setup)
- Preconditions: logged out (fresh context); on the login page.
- Test data: `TEST_USER_EMAIL` (the username) and `TEST_USER_PASSWORD` from `.env`

| # | Action | Expected result |
|---|---|---|
| 1 | Type the username and password, click LOGIN | URL `/web/index.php/dashboard/index` |
| 2 | Look at the page title | `.oxd-topbar-header-breadcrumb-module`: "Dashboard" |
| 3 | Look at the top right | User menu `.oxd-userdropdown-tab` is visible |
| 4 | Reload the page | Still `/web/index.php/dashboard/index`, user menu visible |

- Notes: do not assert the user name (INV-3). Logs in a second time as the same user while other tests use the
  saved session: seen 2026-12-17 that the saved session stays logged in (Q-10 answered).

### TC-LOG-015 - Logged-in user who opens the login page is taken to the dashboard
- Priority: P1   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-12 (seen: #20)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-access.spec.ts` "Logged-in user who opens the login page is taken to the dashboard"
- Preconditions: logged in (saved session).
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/web/index.php/auth/login` | URL `/web/index.php/dashboard/index` |
| 2 | Look at the page | No `form input[name="password"]`; user menu visible |
| 3 | Open `/` | URL `/web/index.php/dashboard/index` |

### Protected pages

### TC-LOG-016 - Logged-out user who opens a protected page is taken to the login page
- Priority: P0   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-13, INV-1 (seen: #11)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-access.spec.ts` "Logged-out user who opens the <page> page is taken
  to the login page" (one test per URL: Dashboard, Employee List, System Users, My Info)
- Preconditions: logged out.
- Test data: `/web/index.php/dashboard/index`, `/web/index.php/pim/viewEmployeeList`,
  `/web/index.php/admin/viewSystemUsers`, `/web/index.php/pim/viewMyDetails` (one run each)

| # | Action | Expected result |
|---|---|---|
| 1 | Open the URL | URL `/web/index.php/auth/login` |
| 2 | Look at the page | Login form `form input[name="username"]` visible; no `.oxd-topbar-header` |

- Notes: the form renders after `domcontentloaded`: wait for the field, not the load event.

### TC-LOG-017 - Logged-out user who opens the site address sees the login page
- Priority: P1   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-13 (seen: #11)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-access.spec.ts` "Logged-out user who opens the site address <address> sees the login page (/, /web/index.php)"
- Preconditions: logged out.
- Test data: `/`, `/web/index.php` (one run each)

| # | Action | Expected result |
|---|---|---|
| 1 | Open the URL | URL `/web/index.php/auth/login` |
| 2 | Look at the page | `form input[name="username"]` visible |

### Reset password

### TC-LOG-018 - User opens the Reset Password page from "Forgot your password?"
- Priority: P1   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-14 (seen: #10)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-reset-password.spec.ts` "User opens the Reset Password page from "Forgot your password?""
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click "Forgot your password?" | URL `/web/index.php/auth/requestPasswordResetCode` |
| 2 | Look at the title | `.orangehrm-forgot-password-title`: "Reset Password" |

- Notes: link locator `.orangehrm-login-forgot-header` (a `p`, see Q-3).

### TC-LOG-019 - User sees "Required" when asking for a password reset with an empty username
- Priority: P1   Level: UI   Category: Negative   Tag: @critical
- Rule: R-15 (seen: #10)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-reset-password.spec.ts` "User sees "Required" when asking for a password reset with an empty username"
- Preconditions: logged out; on `/web/index.php/auth/requestPasswordResetCode`.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click RESET PASSWORD with Username empty | Under Username: "Required" |
| 2 | Look at the URL | Still `/web/index.php/auth/requestPasswordResetCode` |

- Notes: button `.orangehrm-forgot-password-button--reset`.

### TC-LOG-020 - User goes back to the login page with Cancel on Reset Password
- Priority: P2   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-16 (seen: #10)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-reset-password.spec.ts` "User goes back to the login page with Cancel on Reset Password"
- Preconditions: logged out; on `/web/index.php/auth/requestPasswordResetCode`.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click CANCEL | URL `/web/index.php/auth/login` |
| 2 | Look at the page | `form input[name="password"]` visible |

- Notes: button `.orangehrm-forgot-password-button--cancel`.

### TC-LOG-021 - User asks for a password reset for a username
- Priority: P1   Level: Manual   Category: Happy path   Tag: -
- Rule: - (Q-11)
- Status: Blocked (Q-11)
- Existing test: missing
- Preconditions: logged out; an own test user (none yet).
- Test data: the own test user's username

| # | Action | Expected result |
|---|---|---|
| 1 | Type the username, click RESET PASSWORD | Depends on Q-11 |

- Notes: never with the shared Admin username (may send a real email / change the account).

### Logout

Common precondition for TC-LOG-022 and 023: the test logs in on its own in a fresh context (login page, then the
test user's username and password, LOGIN -> `/web/index.php/dashboard/index`), never with the shared saved session.
Logging out ends only the session it is done in (seen #26), so the other tests are safe.

### TC-LOG-022 - User logs out and sees the login page
- Priority: P0   Level: UI   Category: Happy path   Tag: @critical
- Rule: R-21, R-23, INV-1 (seen: #24, #25)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-session.spec.ts` "User logs out and sees the login page"
- Preconditions: logged in through its own login (see "Logout"); on `/web/index.php/dashboard/index`.
- Test data: `TEST_USER_EMAIL` (the username) and `TEST_USER_PASSWORD` from `.env`

| # | Action | Expected result |
|---|---|---|
| 1 | Click the user menu (top right) | Logout item `.oxd-userdropdown-link[href="/web/index.php/auth/logout"]` visible |
| 2 | Click Logout | URL `/web/index.php/auth/login` |
| 3 | Look at the page title | `.orangehrm-login-title`: "Login" |
| 4 | Look at Username | Value is empty |
| 5 | Look at Password | Value is empty |
| 6 | Look above the form | No alert (`.oxd-alert--error`) |
| 7 | Open `/web/index.php/dashboard/index` | URL `/web/index.php/auth/login` |
| 8 | Look at the page | Login form `form input[name="username"]` visible |
| 9 | Look for the top bar | No `.oxd-topbar-header` |

- Notes: user menu `.oxd-userdropdown-tab` (`AppHeader.userMenu`), Logout
  `.oxd-userdropdown-link[href="/web/index.php/auth/logout"]`. Steps 7-9 prove the session really ended (the server
  answered 401 "Session expired" in the exploration); no request check needed, the redirect shows it.

### TC-LOG-023 - Logged-out user cannot go back to the logged-in pages with the Back button
- Priority: P0   Level: UI   Category: State   Tag: @critical
- Rule: R-24, R-23, INV-1 (seen: #28, #29; reload: #25)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-session.spec.ts` "Logged-out user cannot go back to the logged-in pages with the Back button"
- Preconditions: logged in through its own login (see "Logout"), then logged out with the user menu (TC-LOG-022
  steps 1-2); on `/web/index.php/auth/login`.
- Test data: as TC-LOG-022

| # | Action | Expected result |
|---|---|---|
| 1 | Press the browser Back button | URL ends on `/web/index.php/auth/login` |
| 2 | Look at the page | Login form `form input[name="username"]` visible |
| 3 | Look for the top bar | No `.oxd-topbar-header` |
| 4 | Reload the page | URL ends on `/web/index.php/auth/login`; login form `form input[name="username"]` visible |

- Notes: Chromium and Firefox first show the logged-in page kept by the browser for a moment (Q-12), then go to the
  login page; WebKit goes there at once. So the test waits for the final state (`toHaveURL`, then the field, then
  `toHaveCount(0)` on the top bar, all with `TIMEOUT.page`) and never checks right after Back. Which page Back opens
  first differs per browser: do not assert on it. Step 4 asks the server, not the browser's kept page: without it the
  test passed in Firefox even with no logout (review `login-2026-12-17-5.md`, finding 1).

### TC-LOG-024 - User returns to the page they first opened after logging in
- Priority: P1   Level: UI   Category: State   Tag: @critical
- Rule: R-22 (seen: #30)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-session.spec.ts` "User returns to the page they first opened after logging in"
- Preconditions: logged out (fresh context).
- Test data: `/web/index.php/pim/viewEmployeeList`; `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/web/index.php/pim/viewEmployeeList` | URL `/web/index.php/auth/login` |
| 2 | Type the username and password, click LOGIN | URL `/web/index.php/pim/viewEmployeeList` |
| 3 | Look at the page title | `.oxd-topbar-header-breadcrumb-module`: "PIM" |

- Notes: seen once, with this page and a login typed by the QA engineer in a Chromium-based browser; the test runs it in
  all three browsers. Only one page is checked (a page with URL parameters was not explored).

### Accessibility, links, layout

### TC-LOG-025 - Keyboard user can reach "Forgot your password?" with Tab
- Priority: P2   Level: UI   Category: Accessibility   Tag: @standard
- Rule: - (Q-3; today it is skipped: seen #9)
- Status: Blocked (Q-3)
- Existing test: missing
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Press Tab until the focus leaves the form | Depends on Q-3 (`.orangehrm-login-forgot-header` or a link in it gets the focus) |

- Notes: use `BasePage.tabTo()`.

### TC-LOG-026 - Screen-reader user hears the names of the login fields
- Priority: P2   Level: UI   Category: Accessibility   Tag: @standard
- Rule: - (Q-4; today no `for`/`id`/`aria-label`: seen #2)
- Status: Blocked (Q-4)
- Existing test: missing
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Look at the accessible name of Username and Password | Depends on Q-4 |

### TC-LOG-027 - User can close the user menu with Escape
- Priority: P2   Level: UI   Category: Accessibility   Tag: @standard
- Rule: - (Q-6; today it stays open: seen #21)
- Status: Blocked (Q-6)
- Existing test: missing
- Preconditions: logged in (saved session); on the dashboard.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click the user name `.oxd-userdropdown-tab` | `.oxd-dropdown-menu` visible |
| 2 | Press Escape | Depends on Q-6 (`.oxd-dropdown-menu` gone?) |

### TC-LOG-028 - User finds OrangeHRM's social pages linked under the login form, opening in a new tab
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-19 (seen: #1)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-page.spec.ts` "User finds OrangeHRM's social pages linked under the login form, opening in a new tab"
- Preconditions: logged out; on the login page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Look at the footer links `.orangehrm-login-footer-sm a` | 4 links, `href` in this order: `https://www.linkedin.com/company/orangehrm/mycompany/`, `https://www.facebook.com/OrangeHRM/`, `https://twitter.com/orangehrm?lang=en`, `https://www.youtube.com/c/OrangeHRMInc` |
| 2 | Look at their `target` | Each has `target="_blank"` |

- Notes: attributes only; the test does not open the external sites.

### TC-LOG-029 - User on a phone-sized screen sees the whole login form
- Priority: P2   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-20 (seen: #13)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-page.spec.ts` "User on a phone-sized screen sees the whole login form"
- Preconditions: logged out; viewport 375 x 812.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Open the login page | Username, Password and LOGIN visible |
| 2 | Look at their right edges | Each right edge <= 375 px (nothing cut off) |

## Existing tests not in the matrix
None: `tests/e2e/auth.setup.ts` is the only test (TC-LOG-014, partly).

## Suggested automation order
1. TC-LOG-014, 008, 016 (P0, the core of login and access).
2. TC-LOG-001, 002, 003, 007, 009, 015, 017 (P1 login form and redirects).
3. TC-LOG-018, 019 (P1 Reset Password page, no request sent).
4. TC-LOG-004, 005, 006, 010, 011, 020, 028, 029 (P2).
5. TC-LOG-022, 023 (P0 logout), 024 (P1 return after login): done (`login-session.spec.ts`, own login each).
6. After answers: TC-LOG-012 (Q-2), 025 (Q-3), 026 (Q-4), 027 (Q-6); TC-LOG-013 and 021 stay manual until an own
   test user exists.

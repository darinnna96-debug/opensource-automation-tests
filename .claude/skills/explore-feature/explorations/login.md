# Exploration: Login

- Date: 2026-12-17   Environment: https://opensource-demo.orangehrmlive.com (OrangeHRM OS 5.9.1)   Browser: Chromium
- Users: logged out (fresh contexts); main test user (Admin) through the saved session `playwright/.auth/user.json`
  (refreshed by the QA engineer the same day); for logout, throwaway sessions (each from its own run of the login setup
  `npx playwright test --project=setup`, copied before the next run); for Q-5, a login typed by the QA engineer in the
  Claude app's browser pane. Not explored: session expiry (would need a long wait or a changed cookie).
- Update 2026-12-17 (afternoon): charters 5 and 6 (logout, Back after logout, return to the first page after
  login) - Q-5 and Q-7 answered, new Q-12.
- Charters:
  1. Explore the login form with a logged-out browser and empty / partial / spaces-only input, and a wrong login
     with fake `QA-` values (approved by the QA engineer), to discover the field rules and messages (no real sign-in).
  2. Explore the "Forgot your password?" page with a logged-out browser to discover its elements, rules and way back
     (no reset request for a real username).
  3. Explore protected pages and the API with a logged-out browser to discover where the user is sent.
  4. Explore the logged-in side (landing page, the login page while logged in, logout, session expiry) with the saved
     session to discover the "logged in" signal for `auth.setup.ts`.
  5. Explore logout and the Back button after logout with throwaway sessions in Chromium, Firefox and WebKit to
     discover where the user is sent, what the page shows, and whether the session really ends (and only that one).
  6. Explore the return after login with a logged-out browser that opens a protected page, and a login typed by
     the QA engineer, to discover where the user lands (Q-5).

## Summary
Login page with Username and Password (both checked in the browser: "Required" under each empty field, no request
sent; spaces-only counts as empty). The demo account is printed on the page. "Forgot your password?" opens a
Reset Password page with its own "Required" check and Cancel back to login. Logged-out users who open any protected
page are redirected to the login page; the API answers 401 "Session expired". A wrong username/password reloads the
login page with the alert "Invalid credentials" and both fields emptied. Logged in, the user lands on
`/web/index.php/dashboard/index` with the top bar and user menu; opening `/auth/login` or `/` sends a logged-in user
to the dashboard. After a login the user returns to the protected page they first opened (Q-5). Logout (user menu)
sends the user to the empty login page and ends that session on the server, and only that one; Back after logout
ends on the login page too, but Chromium and Firefox first show the logged-in page from the browser's memory for a
moment (Q-12). One unexplained event: a Playwright MCP browser ended on the dashboard after an empty submit (Q-1);
fresh browsers never did (3/3).

## How to get there
| Way in | URL | Notes (roles, logged-out behaviour) |
|---|---|---|
| Direct | `/web/index.php/auth/login` | the login page |
| Site root | `/`, `/web/index.php` | logged out: redirected to `/web/index.php/auth/login` |
| Any protected page | e.g. `/web/index.php/dashboard/index`, `/pim/viewEmployeeList`, `/admin/viewSystemUsers`, `/pim/viewMyDetails` | logged out: redirected to `/web/index.php/auth/login` (final status 200) |
| Forgot password | `/web/index.php/auth/requestPasswordResetCode` | from "Forgot your password?" on the login page |
| Logged in, `/web/index.php/auth/login` or `/` | redirected to `/web/index.php/dashboard/index` | the login page is not shown to a logged-in user |
| Logout | `/web/index.php/auth/logout` | user menu (top right) -> Logout; 302 to `/web/index.php/auth/login` |
| Protected page, logged out, then login | e.g. `/web/index.php/pim/viewEmployeeList` -> `/web/index.php/auth/login` (no parameter in the URL) | after the login: back to the page first opened |

## Screens and elements
### Login (`/web/index.php/auth/login`) - screenshots `login/01-login-page.png`, `login/02-empty-submit.png`
| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Title "Login" | heading | `.orangehrm-login-title` | `h5` |
| Demo credentials box | shows the demo username and password | `.orangehrm-demo-credentials` | two `p` lines; inside `.orangehrm-login-error` |
| Form | posts to `/web/index.php/auth/validate` | `form.oxd-form` (attribute `action="/web/index.php/auth/validate"`) | `novalidate`; hidden CSRF field `input[name="_token"]` |
| Username field | text input, focused on load (`autofocus`) | `form input[name="username"]` | no `maxlength`, no `autocomplete`, no `id`; label not linked (no `for`) |
| Password field | masked input | `form input[name="password"]` | `type="password"`; no `autocomplete`; label not linked |
| Login error alert | shown after a wrong username/password | `.orangehrm-login-error [role="alert"]` (also `.oxd-alert--error`, text in `.oxd-alert-content-text`) | inside `.orangehrm-login-error`, above the demo box; screenshot `login/07-wrong-credentials.png` |
| Field error | message under the field | `.oxd-input-group__message` inside the field's `.oxd-input-group`; field gets class `oxd-input--error` | |
| Login button | submits | `form button[type="submit"]` (also `.orangehrm-login-button`) | Enter in a field also submits |
| Forgot your password? | opens the reset page | `.orangehrm-login-forgot-header` | a `p`, not a link: not reachable with Tab (`tabIndex -1`, no role) |
| Social links | LinkedIn, Facebook, Twitter, YouTube, new tab | `.orangehrm-login-footer-sm a[href*="linkedin"]` etc. | `target="_blank"` |
| Version | "OrangeHRM OS 5.9.1" | `.orangehrm-copyright` (first) | |

### Reset Password (`/web/index.php/auth/requestPasswordResetCode`) - screenshots `login/04-forgot-password.png`, `login/05-forgot-empty-submit.png`
| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Title "Reset Password" | heading | `.orangehrm-forgot-password-title` | `h6` |
| Note | explains the page | `.orangehrm-forgot-password-card-note` | |
| Form | posts to `/web/index.php/auth/requestResetPassword` | `form.oxd-form` | hidden `_token` |
| Username field | | `form input[name="username"]` | |
| Cancel | back to the login page | `.orangehrm-forgot-password-button--cancel` (`button[type="button"]`) | |
| Reset Password | submits | `.orangehrm-forgot-password-button--reset` (`button[type="submit"]`) | not submitted with a username |

### Dashboard after login (`/web/index.php/dashboard/index`) - screenshots `login/08-dashboard.png`, `login/09-user-menu.png`
| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Top bar | only when logged in | `.oxd-topbar-header` | |
| Page title "Dashboard" | module name | `.oxd-topbar-header-breadcrumb-module` | `h6` |
| User menu | opens the user dropdown | `.oxd-userdropdown-tab`; name in `.oxd-userdropdown-name`, photo `.oxd-userdropdown-img` | the display name is shared demo data: never assert on it |
| User dropdown | About, Support, Change Password, Logout | `.oxd-dropdown-menu`, items `.oxd-userdropdown-link` | Escape does not close it |
| Logout | logs out | `.oxd-userdropdown-link[href="/web/index.php/auth/logout"]` | clicked with throwaway sessions only (see "Logout"); screenshot `login/10-after-logout.png` |
| Change Password | | `.oxd-userdropdown-link[href="/web/index.php/pim/updatePassword"]` | not opened |
| Main menu | 12 modules | `.oxd-main-menu .oxd-main-menu-item[href="<path>"]` | see "Main menu" below |

Main menu (Admin user): Admin `/web/index.php/admin/viewAdminModule`, PIM `/pim/viewPimModule`, Leave
`/leave/viewLeaveModule`, Time `/time/viewTimeModule`, Recruitment `/recruitment/viewRecruitmentModule`, My Info
`/pim/viewMyDetails`, Performance `/performance/viewPerformanceModule`, Dashboard `/dashboard/index`, Directory
`/directory/viewDirectory`, Maintenance `/maintenance/viewMaintenanceModule`, Claim `/claim/viewClaimModule`, Buzz
`/buzz/viewBuzz` (all under `/web/index.php`).

## Flows
### Logged-in user
1. Open `/web/index.php/auth/login` with the saved session -> `/web/index.php/dashboard/index`, title "Dashboard".
2. Open `/` -> the same.
3. A second browser with the same saved session opens `/web/index.php/pim/viewEmployeeList` -> logged in, title
   "PIM" (the session works in parallel workers).
4. The API answers 200 with the session (401 "Session expired" without).

### Empty submit
1. Open the login page -> Username field has the focus.
2. Click Login with both fields empty -> "Required" under Username and under Password, both fields get
   `oxd-input--error`, URL unchanged, no POST sent (3/3 fresh browsers).
3. Type one character in Username -> its "Required" goes away; Password keeps "Required".
4. Clear Username again -> "Required" comes back under Username.

### Username only
1. Type `QA-user` in Username, click Login -> only Password shows "Required"; no POST.

### Spaces only, Enter
1. Type 3 spaces in Username, press Enter -> "Required" under both fields; no POST (spaces count as empty).

### Wrong username or password (fake values: `QA-not-a-user` / `QA-not-a-password`)
1. Fill both fields, click Login -> `POST /web/index.php/auth/validate` answers 302 to `/web/index.php/auth/login`
   (about 2-5 s).
2. The login page shows the alert "Invalid credentials" above the demo box; both fields are empty, Username has the
   focus, no "Required" under the fields.
3. Type in Username -> the alert stays.
4. Reload the page -> the alert is gone.
5. Same result with a 303-character `QA-` username (no length error).

### Forgot password
1. Click "Forgot your password?" -> `/web/index.php/auth/requestPasswordResetCode`, title "Reset Password".
2. Click Reset Password with the field empty -> "Required" under Username; no POST.
3. Click Cancel -> back to `/web/index.php/auth/login`.

### Logged-out user opens a protected page
1. Open `/web/index.php/dashboard/index` (or the other URLs above) without a session -> ends on
   `/web/index.php/auth/login`.
2. `GET /web/index.php/api/v2/dashboard/employees/action-summary` without a session -> 401
   `{"error":{"status":401,"message":"Session expired"}}`.

### Logout (throwaway session; same in Chromium, Firefox, WebKit)
1. Dashboard -> click the user menu -> Logout -> `GET /web/index.php/auth/logout` 302 -> `/web/index.php/auth/login`.
2. The login page: title "Login", Username and Password empty, Username has the focus, no alert, no "Required",
   no top bar (screenshot `login/10-after-logout.png`).
3. Reload -> stays on the login page. Open `/web/index.php/dashboard/index` -> back to `/web/index.php/auth/login`.
4. The API with the cookies of the logged-out browser -> 401 `{"error":{"status":401,"message":"Session expired"}}`
   (the cookie `orangehrm` stays, the session behind it is ended).
5. The other sessions of the same user (the tests' saved session, the other browsers' throwaway sessions) stay
   logged in: 6 logouts, the saved session still opened the dashboard.

### Back after logout (throwaway session: dashboard -> PIM via the menu -> Logout -> Back)
1. Chromium: Back opens `/web/index.php/dashboard/index`; for a moment the logged-in page is shown from the
   browser's memory (top bar with the user's name and photo, main menu, dashboard widgets loading), then the page
   goes to `/web/index.php/auth/login` (screenshot `login/11-back-after-logout-chromium.png`).
2. Firefox: Back opens `/web/index.php/pim/viewEmployeeList`; the same: top bar and the PIM search form for a moment
   (no employee rows), then `/web/index.php/auth/login` (`login/11-back-after-logout-firefox.png`).
3. WebKit: Back goes straight to `/web/index.php/auth/login` (`login/11-back-after-logout-webkit.png`).
4. Back once more: login page again (Firefox, WebKit) or the browser's start page (Chromium); never logged in.
5. Which page Back opens differs per browser; where it ends does not: the login page, no top bar, within 5 s.

### Return to the first page after login (the QA engineer logged in, Claude app's browser pane)
1. Logged out, open `/web/index.php/pim/viewEmployeeList` -> `/web/index.php/auth/login` (no parameter in the URL).
2. The QA engineer logs in with the demo account -> `/web/index.php/pim/viewEmployeeList`, title "PIM", logged in (API
   200): the user returns to the page first opened, not to the dashboard. Seen once (one page); a direct login from
   `/auth/login` still lands on the dashboard (`auth.setup.ts`).

## Rules and limits
| Rule | Value | How it was seen |
|---|---|---|
| Username required | yes, checked in the browser | empty submit, no request |
| Password required | yes, checked in the browser | empty submit, no request |
| Spaces-only username | treated as empty ("Required") | 3 spaces + Enter |
| Username max length | none on the field (303 characters kept) | typed `QA-` + 300 x |
| Error clears when typing | yes, per field | typed one character |
| Enter submits | yes | Enter in Username |
| Reset page username required | yes | empty submit |
| After a failed login | both fields emptied, alert until reload (typing does not clear it) | fake `QA-` values, 2 runs |
| Long username on the server | 303 characters: same "Invalid credentials", no length message | fake values |
| Logout ends the session | yes, on the server (API 401 "Session expired" afterwards) | 6 throwaway sessions, 3 browsers |
| Logout ends other sessions of the user | no (only its own) | the saved session stayed logged in |
| After a login from a protected page | back to that page | PIM Employee List, the QA engineer's login |

## Messages
| When | Exact text | Where |
|---|---|---|
| Empty Username / Password on submit | "Required" | under the field (`.oxd-input-group__message`) |
| Empty Username on Reset Password | "Required" | under the field |
| API call without a session | "Session expired" (status 401) | API answer, not shown in the UI |
| Wrong username or password | "Invalid credentials" | alert above the form (`.oxd-alert--error .oxd-alert-content-text`) |

## Session log
| # | Action / input | What happened | Tag |
|---|---|---|---|
| 1 | Open login page | Title "Login", box "Username : Admin" / "Password : admin123", fields Username/Password, Login, "Forgot your password?", version "OrangeHRM OS 5.9.1" | NOTE |
| 2 | Look at the DOM | No `data-testid`; OXD classes; `name="username"`/`name="password"`; labels without `for`; no `autocomplete` (Chrome console suggests "current-password") | NOTE |
| 3 | Playwright MCP browser: click Login, fields empty | Ended on `/web/index.php/dashboard/index`, logged in (user name "Rusnhi mane"). Not seen in fresh browsers (#4) | QUESTION |
| 4 | Fresh browser x3: click Login, fields empty | "Required" under both fields, no POST, URL unchanged | NOTE |
| 5 | `QA-user` + empty password | "Required" only under Password | NOTE |
| 6 | 3 spaces + Enter | "Required" under both | NOTE |
| 7 | Type 1 char / clear | Username error goes / comes back | NOTE |
| 8 | 303-character username | all kept, no limit on the field | IDEA |
| 9 | Tab from Username | Password -> Login -> social links; "Forgot your password?" skipped | QUESTION |
| 10 | Forgot password: open, empty submit, Cancel | see Flows | NOTE |
| 11 | Logged out: 6 protected URLs | all end on `/auth/login` | NOTE |
| 12 | Logged out: API GET | 401 "Session expired" | NOTE |
| 13 | Width 375 px | fields and button fully visible (`login/06-mobile.png`) | NOTE |
| 14 | One run: login page did not show the Login button within 30 s | passed on the next run | RISK |
| 15 | `QA-not-a-user` / `QA-not-a-password` -> Login (x3 successful runs) | 302 back to login, alert "Invalid credentials", fields emptied | NOTE |
| 16 | Type in Username after the alert | alert stays | QUESTION |
| 17 | Reload after the alert | alert gone | NOTE |
| 18 | 303-character `QA-` username + fake password | "Invalid credentials", no length message | NOTE |
| 19 | One run: opening the login page gave a Chrome error page (no answer from the demo) | next run fine | RISK |
| 20 | Saved session: open `/auth/login`, `/`, dashboard | all end on `/web/index.php/dashboard/index`, top bar shown | NOTE |
| 21 | Open the user menu, press Escape | menu shows About, Support, Change Password, Logout; stays open after Escape | QUESTION |
| 22 | Second browser, same saved session | logged in (PIM page) | NOTE |
| 23 | Throwaway sessions: 3 + 3 runs of the login setup, copied; then a fresh one for the tests | 7 separate sessions, all logged in | NOTE |
| 24 | Dashboard -> user menu -> Logout (3 browsers) | 302 to `/auth/login`, empty fields, focus in Username, no message | IDEA |
| 25 | After logout: reload, open the dashboard, call the API | login page, login page, 401 "Session expired" | IDEA |
| 26 | Saved session after 6 logouts of the same user | still logged in | NOTE |
| 27 | First page of the browser = dashboard -> Logout -> Back (Chromium) | browser start page (`about:blank`): an automation-only history, repeated with a real one (#28) | NOTE |
| 28 | Dashboard -> PIM -> Logout -> Back (3 browsers) | ends on `/auth/login` in all; Chromium and Firefox show the logged-in page with the user's name for a moment first | QUESTION |
| 29 | Back once more | login page or browser start page, never logged in | NOTE |
| 30 | Logged out: open PIM Employee List -> login (the QA engineer, browser pane) | lands on `/pim/viewEmployeeList`, logged in | IDEA |

## Findings
- QUESTION Q-1: a Playwright MCP browser (opened with the empty saved session) landed on the dashboard, logged in,
  after one click on Login with empty fields. Not reproduced: 3/3 fresh browsers showed "Required" and sent nothing.
  Was that browser already logged in (or did someone type in its window)? Recheck once with a fresh MCP session.
- QUESTION Q-2: after "Invalid credentials" the alert stays while the user types new values (until the next submit or
  a reload). Intended? Steps: wrong login with fake values, then type in Username.
- NOTE: a wrong password for an existing username was not tried (it would hit the shared Admin account), so it is not
  known whether the message is the same as for an unknown username, or whether the account locks after several tries.
- QUESTION Q-3: "Forgot your password?" is a `p`, not a link or button: keyboard users cannot reach it with Tab.
  Intended? (accessibility standard)
- QUESTION Q-4: form labels have no `for` / the inputs no `id` or `aria-label`, so screen readers get no field names
  (placeholders only). Intended?
- QUESTION Q-5 (answered 2026-12-17, seen): after login the user returns to the protected page they first opened
  (PIM Employee List), not the dashboard. Seen once with one page.
- QUESTION Q-7 (answered 2026-12-17, seen): Logout goes to `/web/index.php/auth/login` with empty fields and no
  message, ends that session on the server (API 401) and no other session of the user; Back, reload or a direct
  link afterwards end on the login page.
- QUESTION Q-12: after logout, Back shows the logged-in page (top bar with the user's name and photo, menu, page
  form; no employee rows) for a moment in Chromium and Firefox before the redirect to login. Intended, or should
  the pages tell the browser not to keep them (e.g. `Cache-Control: no-store`)? Steps: dashboard -> PIM -> Logout ->
  Back; watch the first second (screenshots `login/11-back-after-logout-chromium.png`, `-firefox.png`).
- QUESTION Q-6: the user menu does not close with Escape (keyboard users). Intended? Steps: dashboard -> click the
  user name -> press Escape.
- NOTE: Q-1 can no longer be rechecked with an empty saved session; if it happens again, note the time and whether a
  Playwright window was open.
- RISK: the demo is public and shared: the Admin account's display name was changed by someone else ("Rusnhi mane");
  never assert on names or data the tests did not create.
- RISK: the demo was slow once (login page not ready in 30 s) and did not answer once (Chrome error page); use a
  named wait, and check
  `node scripts/wait-for-app.ts` before calling a failure a bug.
- RISK: a logout ends the session it is done in, so a logout test must log in on its own (a fresh context and the
  login form, like `auth.setup.ts`), never with the shared `user.json`. Other sessions are safe (#26).
- RISK: after Back the logged-in page shows for a moment (Q-12): a test must wait for the final state (URL ends
  with `/auth/login`, login form shown, no top bar), never check right after Back. Which page Back opens differs per
  browser: do not assert on it.
- IDEA: tests for Logout (login page, empty fields, then the dashboard link sends back to login), Back after logout
  (ends on the login page, no top bar), and the return to the first page after a login (needs a login in the test).
- IDEA: tests for "Required" on each field, spaces-only username, error clearing when typing, Enter submits, no
  request on empty submit, protected URLs redirect to login, Reset Password "Required" and Cancel.
- IDEA: wrong login shows "Invalid credentials" and empties both fields; very long username gives the same message.

## Coverage
| Charter | Status | Why |
|---|---|---|
| 1. Login form, logged out | covered | field rules, "Required", wrong login with fake `QA-` values; not tried: wrong password for an existing user (shared Admin account) |
| 2. Forgot password | partial | page, empty submit and Cancel covered; a real reset request not sent (would act on a real account) |
| 3. Protected pages logged out | covered | 6 URLs and one API endpoint |
| 4. Logged-in side | partial | landing page, logged-in redirects, user menu covered (logout and the return after login: charters 5, 6); session expiry not explored (needs a long wait or a changed cookie) |
| 5. Logout and Back | covered | 3 browsers, throwaway sessions; Back with a real history (#28) |
| 6. Return after login | partial | seen once with one page (PIM Employee List) and the QA engineer's login; other pages, and a page with parameters, not tried |

## Data and clean-up
Created: nothing. The only requests that reached the server were failed logins with `QA-not-a-user` and a 303-character
`QA-` username (no account exists, nothing stored that the UI shows).
Deleted: nothing. Clean-up check: not needed.
Charters 5, 6: 7 logins of the main test user through `auth.setup.ts` (6 throwaway sessions, all logged out again,
and a fresh saved session for the tests) and one login by the QA engineer in the browser pane (still logged in there).
No data created or changed in the app. Scripts in the session scratchpad (not in the repo).
Files: screenshots in `login/`; a Playwright MCP console log `console-2026-12-17T10-18-30-896Z.log` (one Chrome hint
about `autocomplete`), can be deleted.

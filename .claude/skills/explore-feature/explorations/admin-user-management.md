# Exploration: Admin > User Management (system users)

- Date: 2026-12-17   Environment: https://opensource-demo.orangehrmlive.com   Browser: Chromium, 1280x720
- Users: main test user (Admin, saved session; its own system user is "Admin", employee John Mike Doe, empNumber 7);
  logged out (script, fresh context)   Not explored: saving a user (create, edit, delete: needs a password, which
  Claude never types), the delete dialog and bulk delete on other users, the password rules on this form, logging
  in as a created user, the ESS role's view, paging (15 users, no second page), the other Admin tabs (Job,
  Organization, Qualifications, More)
- Charters:
  1. Explore the System Users list with the filters (Username, User Role, Employee Name, Status), Reset, sort, select
     all, a reload and a direct link to discover what each filter does, the messages and what is kept.
  2. Explore Add User with empty, spaces-only, too short, too long, taken and not-picked values (saving blocked, no
     password typed) to discover the field rules and exact messages.
  3. Explore Edit User of our own user (opened, nothing saved), deleting our own user, and unknown user ids to
     discover the form, the Change Password part and the protections.
  4. Explore the logged-out view and the URLs.

## Summary
User Management lists the app's login accounts ("system users": username, role Admin / ESS, linked employee,
Enabled / Disabled) at `/admin/viewSystemUsers`, with Add User and Edit User at `/admin/saveSystemUser[/<id>]`.
Every user belongs to an employee (picked from name hints). Username: 5-40 characters, unique (case and outer spaces
ignored, "Already exists"). Our own user cannot be deleted ("Cannot be deleted") or selected. One likely bug: a
username search of only spaces shows "Invalid Parameter" with an empty table but the old "(15) Records Found" count
(the same pattern as BUG-01 in PIM). Saving was not explored: a user needs a password.

## How to get there
| Way in | URL | Notes (roles, logged-out behaviour) |
|---|---|---|
| Main menu Admin `.oxd-main-menu-item[href="/web/index.php/admin/viewAdminModule"]` | `/web/index.php/admin/viewAdminModule` -> `/web/index.php/admin/viewSystemUsers` | Admin; logged out -> `/web/index.php/auth/login` (#27) |
| Top bar "User Management" (1st `.oxd-topbar-body-nav-tab`) -> "Users" (`.oxd-dropdown-menu a[role="menuitem"]`, `href="#"`) | `/web/index.php/admin/viewSystemUsers` | only one item |
| List Add button | `/web/index.php/admin/saveSystemUser` | title "Add User"; logged out -> login page |
| Row pencil button | `/web/index.php/admin/saveSystemUser/<id>` (Admin = 1) | title "Edit User"; logged out -> login page |
| API | `GET /web/index.php/api/v2/admin/users?limit=50&offset=0&sortField=u.userName&sortOrder=ASC` | logged out: 401 `{"error":{"status":401,"message":"Session expired"}}` |

## Screens and elements

### System Users list (`/web/index.php/admin/viewSystemUsers`) - screenshot `admin-user-management/01-user-list.png`
Page title `.oxd-topbar-header-breadcrumb` "Admin" / "User Management"; filter card title `.oxd-table-filter-title`
"System Users". Filter inputs have no `name`: by position in `.oxd-table-filter .oxd-grid-item` (0-based).

| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Username | exact match, case ignored, spaces not trimmed | `.oxd-table-filter .oxd-grid-item` nth(0) `input` | "admin" finds Admin; "Adm" finds nothing; only spaces -> BUG (#8) |
| User Role | select | nth(1) `.oxd-select-text` -> `.oxd-select-dropdown [role="option"]` | "-- Select --", "Admin", "ESS" (`userRoleId=1` for Admin) |
| Employee Name | name hints; search uses the picked employee | nth(2) `input` (placeholder "Type for hints..."); hints `.oxd-autocomplete-dropdown [role="option"]` | typed but not picked -> "Invalid" under the field, no request (#5); picked -> `empNumber=<n>` |
| Status | select | nth(3) `.oxd-select-text` | "-- Select --", "Enabled", "Disabled" (`status=0` for Disabled) |
| Search | runs the search | `.oxd-table-filter button[type="submit"]` | |
| Reset | clears the filters and reloads the list | `.oxd-table-filter button.oxd-button--ghost` | `type="button"` here, NOT `type="reset"` as in PIM |
| Add | opens Add User | `.orangehrm-header-container button` | |
| Record count | "(15) Records Found", "(1) Record Found", "No Records Found", "(14) Records Selected" | `.orangehrm-horizontal-padding .oxd-text--span` | |
| Column headers | (checkbox), Username, User Role, Employee Name, Status, Actions | `.oxd-table-header [role="columnheader"]` | |
| Sort | icon opens "Ascending" / "Descending" | header nth(n) `.oxd-table-header-sort-icon` -> `.oxd-table-header-sort-dropdown-item` nth(0) / nth(1) | default Username ascending; Q-6 on the default icons |
| Select all | ticks every row but our own | header nth(0) `.oxd-checkbox-input` | "(14) Records Selected" of 15 + Delete Selected (#12) |
| Rows | one card per user | `.oxd-table-body .oxd-table-card`; cells `.oxd-table-cell` (2nd Username, 3rd Role, 4th Employee Name, 5th Status) | find a row by its username (XPath on test data), never by position |
| Row checkbox | selects the row | `.oxd-table-card .oxd-checkbox-input` | own user's row: wrapper `.oxd-table-card-cell-hidden` (opacity 0) |
| Delete Selected | bulk delete | `.orangehrm-horizontal-padding button.oxd-button--label-danger` | not clicked |
| Delete / Edit | per row | `.oxd-table-cell-actions button:has(.bi-trash)` / `button:has(.bi-pencil-fill)` | order is trash, pencil (PIM: pencil, trash): use the icon, not the position |
| Pagination | 50 per page (`limit=50`) | `nav[aria-label="Pagination Navigation"]` | not shown: 15 users |

### Add User (`/web/index.php/admin/saveSystemUser`) - screenshots `admin-user-management/06`, `07`
Title `.orangehrm-main-title` "Add User". Fields by position in `form.oxd-form .oxd-grid-item`; every label has
`.oxd-input-field-required`. Field message: `.oxd-input-group__message` in the field's `.oxd-input-group`.

| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| User Role * | select | nth(0) `.oxd-select-text` | "-- Select --", "Admin", "ESS"; no default |
| Employee Name * | name hints; must be picked | nth(1) `input` | picked "Luis Medina" shows "Luis  Medina" (two spaces: no middle name) (#17) |
| Status * | select | nth(2) `.oxd-select-text` | "-- Select --", "Enabled", "Disabled"; no default |
| Username * | text, server unique check | nth(3) `input` (`autocomplete="off"`, no `type`) | `GET /api/v2/admin/validation/user-name?userName=<trimmed>` after each change (#15) |
| Password * | password | `form.oxd-form input[type="password"]` nth(0) | hint `.user-password-hint`; nothing typed (no password typed by Claude) |
| Confirm Password * | password | `input[type="password"]` nth(1) | |
| Required hint | "* Required" | `.orangehrm-form-hint` | |
| Cancel | back to the list, nothing saved | `form.oxd-form button.oxd-button--ghost` | -> `/admin/viewSystemUsers`, still 15 users (#22) |
| Save | saves | `form.oxd-form button[type="submit"]` | saving blocked in this session (`page.route` abort) |

### Edit User (`/web/index.php/admin/saveSystemUser/<id>`) - screenshots `admin-user-management/08`, `09`
Title "Edit User". Same fields filled in (own user: "Admin", "John Mike Doe", "Enabled", "Admin"), no password
fields; a "Change Password ?" checkbox ("Yes", `form.oxd-form .oxd-checkbox-input`, input `type="checkbox"`
unticked) adds "Password *" and "Confirm Password *" (`input[type="password"]`, 2) and removes them again when
unticked. For our own user the role and status selects are active (not tried: Q-7). Nothing saved.

### Toasts
`.oxd-toast--error` / `--info`, title `.oxd-text--toast-title`, text `.oxd-text--toast-message` (as in PIM).

## Flows

### Search
1. Username "admin" -> Search -> "(1) Record Found", row "Admin | Admin | John Doe | Enabled" (#3).
2. Username "Adm" -> "No Records Found" in the count and an info toast "Info" / "No Records Found" (#4).
3. User Role "Admin" -> "(4) Records Found", all rows "Admin"; + Status "Disabled" -> "No Records Found"; Status
   "Disabled" alone -> "No Records Found" (no disabled user on the demo now) (#6).
4. Employee Name: type "John" -> hints "John David Doe", "John Mike Doe", "joker john selvam", "JohnXp8kR SmithQw3nL";
   Search without picking -> "Invalid" under the field, no request; pick "John David Doe" -> "(3) Records Found",
   every row's Employee Name "John Doe" (#5, Q-5).
5. Reset -> every filter empty / "-- Select --", "(15) Records Found" (#7).
6. Filters and sort are not kept after a reload (back to "-- Select --" and Username ascending) (#7, #11).

### Own user protections
1. Trash on our own row "Admin" -> error toast "Error" / "Cannot be deleted", no dialog, no request (#13).
2. Select all -> 14 of 15 rows ticked, "(14) Records Selected", " Delete Selected"; our row's checkbox is invisible
   (opacity 0); clicking it toggles the hidden input but the count stays "(15) Records Found" (#12).

### Add User checks (nothing saved)
1. Save on the empty form -> "Required" under User Role, Employee Name, Status, Username, Password; "Passwords do
   not match" under Confirm Password (#14, Q-3); URL unchanged.
2. Username: see "Rules and limits" (#15, #16).
3. Employee Name "QAZZnomatch" -> hint "No Records Found"; leaving the field -> "Invalid"; "Luis" typed, not picked
   -> "Invalid"; picked -> value "Luis  Medina", no message (#17).
4. Cancel -> list, still 15 users (#22).

## Rules and limits
| Rule | Value | How it was seen |
|---|---|---|
| Username (Add) | required; 5-40 characters | "abcd" -> "Should be at least 5 characters" (no server check sent); "QA-ab" (5) and 40 ok; 41 -> "Should not exceed 40 characters" (#15) |
| Username unique | case ignored, outer spaces trimmed for the check | "Admin", "admin", " Admin " -> "Already exists" (#16) |
| Username spaces only | counts as empty | "     " -> "Required" (#15) |
| Employee Name | must be picked from the hints | typed only -> "Invalid" (#5, #17) |
| User Role, Status | required, no default | "Required" on empty Save (#14) |
| Username search (list) | exact, case ignored, spaces kept | "admin" finds Admin; "  Admin  " -> "No Records Found" (Q-1) |
| Own user | cannot be deleted or selected | (#12, #13) |
| Sort | Username, User Role, Employee Name, Status (`sortField` `u.userName`, `r.displayName`, `e.firstName`, `u.status`) | (#10) |
| Kept after a reload | nothing (filters, sort) | (#7, #11) |

## Messages
| When | Exact text | Where |
|---|---|---|
| Field empty on Save | "Required" | under the field |
| Confirm Password on an empty Save | "Passwords do not match" | under Confirm Password |
| Username too short / too long | "Should be at least 5 characters" / "Should not exceed 40 characters" | under Username |
| Username taken | "Already exists" | under Username |
| Employee name not picked | "Invalid" | under Employee Name (list filter and Add User) |
| No hint for the typed name | "No Records Found" | name hint dropdown |
| Search without a match | "Info" / "No Records Found" | info toast; count "No Records Found" |
| Search of only spaces | "Error" / "Invalid Parameter" | error toast (BUG-03) |
| Delete own user | "Error" / "Cannot be deleted" | error toast |
| Password hint | "For a strong password, please use a hard to guess combination of text with upper and lower case characters, symbols and numbers" | under Password |

## Session log
| # | Action / input | What happened | Tag |
|---|---|---|---|
| 1 | Main menu Admin | `/admin/viewAdminModule` -> `/admin/viewSystemUsers`, "(15) Records Found", 15 rows, no pagination | NOTE |
| 2 | List request | `GET /api/v2/admin/users?limit=50&offset=0&sortField=u.userName&sortOrder=ASC` | NOTE |
| 3 | Username "admin" | "(1) Record Found", Admin: exact match, case ignored | IDEA |
| 4 | Username "Adm" | "No Records Found" + toast "Info" / "No Records Found": no partial match | IDEA |
| 5 | Employee Name "John" typed, not picked, Search | "Invalid" under the field, no request; picked hint -> `empNumber=167`, 3 rows | IDEA |
| 6 | Role Admin; + Disabled; Disabled alone | "(4) Records Found"; "No Records Found"; "No Records Found" | NOTE |
| 7 | Reset; reload with filters set | all filters cleared, "(15) Records Found"; reload clears filters too | IDEA |
| 8 | Username "   " (and " "), Search, 3 times | 422 `{"message":"Invalid Parameter","data":{"invalidParamKeys":["username"]}}`, toast "Error" / "Invalid Parameter", no rows, count still "(15) Records Found" (3 of 3) | BUG |
| 9 | Username "  Admin  ", 41 characters, `QA-'"<b>` | "No Records Found" each (spaces not trimmed); no message for length; special characters harmless | QUESTION |
| 10 | Sort Username desc; Status asc; Role desc; Employee Name asc | request `sortField` changes, order follows, the sorted column's icon changes (`bi-sort-alpha-up` / `-down`), the others `bi-arrow-down-up` | NOTE |
| 11 | Reload after sorting | back to Username ascending | NOTE |
| 12 | Select all | "(14) Records Selected", our "Admin" row not ticked (checkbox opacity 0), " Delete Selected"; click on our hidden checkbox: count unchanged | IDEA |
| 13 | Trash on our own row "Admin" | toast "Error" / "Cannot be deleted", no dialog, no DELETE request | IDEA |
| 14 | Add User, Save empty | "Required" x5, "Passwords do not match" under Confirm Password | QUESTION |
| 15 | Username "abcd", "QA-ab", 40, 41, "     " | "Should be at least 5 characters", none, none, "Should not exceed 40 characters", "Required"; server check `GET /api/v2/admin/validation/user-name` for 5+ characters | IDEA |
| 16 | Username "Admin", "admin", " Admin " | "Already exists" each (check sent with "Admin" trimmed) | QUESTION |
| 17 | Employee Name "QAZZnomatch", "Luis" not picked, "Luis" picked | hint "No Records Found" + "Invalid"; "Invalid"; value "Luis  Medina", no message | IDEA |
| 18 | Edit our own user (pencil) | `/admin/saveSystemUser/1`, "Edit User", values filled, no password fields; role and status active | QUESTION |
| 19 | Tick / untick "Change Password ?" | 2 password fields appear (required) / disappear | NOTE |
| 20 | `/admin/saveSystemUser/999999` | API 404 "Record Not Found"; page shows an empty "Edit User" form, no message | QUESTION |
| 21 | `/admin/saveSystemUser/abc` | API `/admin/users/0` 422 "Invalid Parameter"; same empty form, no message | QUESTION |
| 22 | Add User -> Cancel | back to the list, still 15 users | IDEA |
| 23 | Employee Name column vs hints | the column shows first + last name only: "John David Doe" and "John Mike Doe" both show "John Doe" | QUESTION |
| 24 | Default sort icons | Username, User Role and Employee Name all show `bi-sort-alpha-down`, Status `bi-arrow-down-up`, while only Username is sorted | QUESTION |
| 25 | Users on the demo | 15, many made by other testers ("shalu-...", "johndoe1796402167905"); all Enabled | RISK |
| 26 | Saving a user | needs an employee and a password: not done (Claude types no passwords) | RISK |
| 27 | Logged out: the list, Add, Edit, `viewAdminModule` | each -> `/web/index.php/auth/login`; API 401 "Session expired" | IDEA |

## Findings
- BUG-03 (in `bug-reports.md`): A username search of only spaces shows an empty list with the old record count. Steps: Admin > User
  Management, Username " " (or "   "), Search. Expected: the count matches the table (or the spaces are ignored and
  every user is listed). Actual: toast "Error" / "Invalid Parameter" (API 422, `invalidParamKeys: ["username"]`),
  no rows, the count still "(15) Records Found". 3 of 3 in Chromium; retest 1 Chromium + 1 Firefox, both the same. Same pattern as BUG-01 (PIM Employee Id).
  Screenshot `admin-user-management/02-spaces-search.png`.
- QUESTION Q-1: The list's Username search does not trim spaces ("  Admin  " -> "No Records Found") while Add
  User's unique check does (" Admin " -> "Already exists"). Should the search trim them? (#9, #16)
- QUESTION Q-2: A taken username shows "Already exists" here but "Username already exists" in PIM Add Employee
  (login details). Which text is intended? (#16)
- QUESTION Q-3: Save on the empty form shows "Passwords do not match" under Confirm Password, though both fields are
  empty (PIM login details do the same). Should it be "Required" or nothing? (#14)
- QUESTION Q-4: An unknown user id (`/admin/saveSystemUser/999999`, `/abc`) shows an empty Edit User form with no
  message; PIM shows "No Records Found" for an unknown employee. What should the user see? (#20, #21)
- QUESTION Q-5: The Employee Name column leaves out the middle name, so different employees look the same ("John
  David Doe" and "John Mike Doe" both "John Doe"). Intended? (#23)
- QUESTION Q-6: On first load three columns show the "sorted" icon although only Username is sorted. Intended? (#24)
- QUESTION Q-7: Can a user change their own role or disable themselves? The selects are active on our own Edit User
  form; not tried (it would change the shared Admin account). (#18)
- RISK: Creating a user creates a real login on a public demo. Tests need an own `QA-` employee (`ownEmployee`), a
  `QA-` username, a test password typed by the test (never by Claude), and a delete afterwards; never edit, disable
  or delete "Admin" or other people's users.
- RISK: The list is shared (15 users, other testers add and remove theirs): never assert totals or other rows.
- IDEA: exact, case-insensitive username search; no-match toast; role and status filters; employee filter needs a
  picked name; Reset; own user cannot be deleted or selected; Add User required fields and username 5-40 and taken;
  Cancel saves nothing; logged-out redirects.

## Coverage
| Charter | Covered / partial / not explored | Why |
|---|---|---|
| 1. List, filters, sort | partial | paging not seen (15 users); Delete Selected and the delete dialog on other users not clicked (other people's data) |
| 2. Add User checks | partial | the password rules not tried (no password typed by Claude); saving blocked |
| 3. Edit, own user, unknown ids | partial | nothing saved; Change Password not filled; own role / status change not tried (Q-7) |
| 4. Logged-out view, URLs | covered | |
| (not a charter) Create, edit, delete a `QA-` user | not explored | needs a password typed. The QA engineer's decision (2026-12-17): the tests confirm this flow; see below |

Save flow, decided by the QA engineer 2026-12-17: not explored by hand; the tests confirm it on their first run. For
test design: expect only what was seen (the list row after Save: username, role, employee, status; Cancel; the field
rules above). Texts not seen here (the save toast, the delete dialog and toast on this page) come from PIM where the
same component was seen ("Successfully Updated", "Successfully Deleted", dialog "Are you Sure?") and are marked
"seen in PIM, confirm on the first run"; the save toast after Add User was never seen: a QUESTION until the first
run shows it. A first run that shows another text is checked by hand before anything is called a bug.

## Data and clean-up
Created: nothing (every save request was aborted with `page.route` as a safety net; no Save with complete data was
clicked). Deleted: nothing. Clean-up check: `GET /web/index.php/api/v2/admin/users?limit=200` -> 15 users, none
starting with `QA-` (same 15 as at the start).

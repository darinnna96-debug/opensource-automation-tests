# Test cases: Admin > User Management (system users)

- Date: 2026-12-17   Based on: explorations/admin-user-management.md (2026-12-17), explorations/pim.md (texts of the shared
  components, marked "PIM"), bug-reports.md (BUG-03), .claude/qa-project-context.md; no product specification
- Status: approved by the QA engineer 2026-12-17; P0 automated, P1 automated 2026-12-18

## Summary
| | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| UI | 4 | 9 | 10 | 23 |
| Manual | 0 | 0 | 0 | 0 |

Covered: 13 (all P0 and P1)   Partly: 0   Missing: 10   Blocked: 2 (TC-ADM-022, 023)

Save flow, decided by the QA engineer 2026-12-17: creating, editing and deleting a user was not explored (it needs a
password). Those cases expect only what was seen; steps whose result was seen only in PIM (same components) or not
at all are marked **(first run)**: the first run confirms them, and a different result is checked by hand before it
is called a bug.

Not designed (not explored): logging in as a created user, the ESS role's view of the app, bulk delete (Delete
Selected clicked), paging (15 users, no second page), the password rules of this form (the same component as PIM
TC-PIM-017, 018, 019), changing the own user's role or status (Q-7), the other Admin tabs.

## Rules
| ID | Rule | Source |
|---|---|---|
| R-1 | Main menu Admin opens `/web/index.php/admin/viewSystemUsers`; filter card title "System Users" | seen #1 |
| R-2 | Username search is an exact match with letter case ignored: "(1) Record Found" and that user's row | seen #3 |
| R-3 | A search without a match: count "No Records Found" and toast "Info" / "No Records Found" (part of a username finds nothing) | seen #4 |
| R-4 | User Role filter "Admin" lists only users whose User Role is "Admin" | seen #6 |
| R-5 | Employee Name filter: a typed name that is not picked shows "Invalid" under the field and the list is not searched | seen #5 |
| R-6 | Employee Name filter: a picked hint lists that employee's users; the Employee Name column shows "<first> <last>" | seen #5, #23 |
| R-7 | Reset empties every filter and lists all users again: "(n) Records Found" | seen #7 |
| R-8 | A column sorts by its header icon: Ascending / Descending; the sorted column's icon is `bi-sort-alpha-down` / `bi-sort-alpha-up`; usernames are ordered with letter case ignored | seen #10 |
| R-9 | Select all ticks every row except the logged-in user's: "(n) Records Selected" with n = rows - 1, and a Delete Selected button | seen #12 |
| R-10 | The logged-in user ("Admin") cannot be deleted: toast "Error" / "Cannot be deleted", no dialog | seen #13 |
| R-11 | Add User, Save on the empty form: "Required" under User Role, Employee Name, Status, Username and Password; the URL stays | seen #14 |
| R-12 | Username: 4 characters -> "Should be at least 5 characters"; 5 and 40 no message; 41 -> "Should not exceed 40 characters" | seen #15 |
| R-13 | A username of only spaces counts as empty: "Required" | seen #15 |
| R-14 | A taken username is refused with letter case and outer spaces ignored: "Already exists" | seen #16 (text: Q-2) |
| R-15 | Add User Employee Name must be picked: a name without a hint shows the hint "No Records Found", and leaving the field shows "Invalid" | seen #17 |
| R-16 | Cancel on Add User goes to `/web/index.php/admin/viewSystemUsers` and saves nothing | seen #22 |
| R-17 | Edit User shows the user's role, employee, status and username; "Change Password ?" ticked adds Password and Confirm Password, unticked removes them | seen #18, #19 |
| R-18 | Logged out, the Admin pages (`viewAdminModule`, the list, Add User, Edit User) go to `/web/index.php/auth/login` | seen #27 |
| R-19 | Add User with role, picked employee, status, username and matching passwords saves a user that the list then shows | first run 2026-12-17 (TC-ADM-001, 3 browsers: Save goes to the list) |
| R-20 | Saving an edited user shows toast "Success" / "Successfully Updated" and the list shows the new value | PIM #32 (same component); confirmed by the first run of TC-ADM-004 (3 browsers) |
| R-21 | Delete asks "Are you Sure?" / "The selected record will be permanently deleted. Are you sure you want to continue?"; "No, Cancel" deletes nothing; "Yes, Delete" shows "Success" / "Successfully Deleted" | PIM #17, #34; "Yes, Delete" part confirmed by the first run of TC-ADM-002 (3 browsers) |
| R-22 | An unknown user id in the Edit User URL: what the user sees | open (Q-4) |
| R-23 | After a username search the count matches the table (broken by a username of only spaces) | bug BUG-03; expected result open (Q-8) |

## Invariants
| ID | Must always hold | Source |
|---|---|---|
| INV-1 | The logged-in user can never be deleted or selected for deleting (it is the shared demo login) | seen #12, #13 |
| INV-2 | The record count matches the rows shown | seen #3, #7; broken: BUG-03 |
| INV-3 | Tests change only their own `QA-` users and employees, found by their username; never "Admin" or other people's users | qa-project-context "Test accounts", seen #25 |
| INV-4 | A deleted user is gone from the list search | first run of TC-ADM-002 (3 browsers) |

## Risks
| Risk | Impact | Probability | Score | Source |
|---|---|---|---|---|
| Other demo users add and remove users: totals and other rows are not stable | 3 | 5 | 15 | seen #25 |
| A test fails before its delete and leaves a `QA-` user: a real login on a public demo | 4 | 3 | 12 | qa-project-context "Test data" |
| The save flow's texts and pages were not seen: the first run may differ | 3 | 4 | 12 | The QA engineer's decision |
| A test edits or deletes "Admin" or someone else's user: the shared login breaks for everyone | 5 | 2 | 10 | seen #18 (own role and status are editable) |
| A username search of only spaces shows the old count | 2 | 5 | 10 | BUG-03 |
| Username messages wait for a server check (`/admin/validation/user-name`) and lag fast changes | 2 | 4 | 8 | seen #15; PIM "Flakiness" |
| Name hints appear only when typed key by key | 2 | 4 | 8 | seen #5, #17; PIM #12 |
| Another demo user switches the UI language (texts fail) | 3 | 2 | 6 | qa-project-context "Flakiness" |

## Questions
| ID | Question | Blocks |
|---|---|---|
| Q-1 | The list's Username search does not trim spaces ("  Admin  " -> "No Records Found") while Add User's unique check does. Should the search trim them? | none (no case asserts it) |
| Q-2 | A taken username shows "Already exists" here, "Username already exists" in PIM. Which text is intended? | none (TC-ADM-017 expects the text seen here; changes if the dev team picks the other) |
| Q-3 | Save on the empty form shows "Passwords do not match" under Confirm Password though both are empty. Intended? | none (TC-ADM-014 does not check Confirm Password) |
| Q-4 | What should an unknown user id (`/admin/saveSystemUser/999999`) show? Now: an empty Edit User form, no message (PIM shows "No Records Found") | TC-ADM-022 |
| Q-5 | The Employee Name column leaves out the middle name ("John David Doe" and "John Mike Doe" both "John Doe"). Intended? | none (tests use own employees without a middle name) |
| Q-6 | Three columns show the "sorted" icon on first load, only Username is sorted. Intended? | none (TC-ADM-012 checks the icon after its own sort) |
| Q-7 | Can a user change their own role or disable themselves? Not tried (shared Admin account) | none (not designed) |
| Q-8 | Username of only spaces (BUG-03): should the list show every user (spaces ignored) or "No Records Found"? | TC-ADM-023 |
| Q-9 | Which toast does Add User show after Save? (not seen; Save goes back to the list: TC-ADM-001 first run) | none (TC-ADM-001 does not check the toast) |

## Coverage matrix
| Rule | TC | Scenario | Category | Priority | Level | Existing test |
|---|---|---|---|---|---|---|
| R-19, R-6 | TC-ADM-001 | Add an ESS user for an own employee, find it in the list | Happy path | P0 | UI | covered: `admin/admin-user-management.spec.ts` |
| R-21, INV-4 | TC-ADM-002 | Delete an own user, gone from the search | Happy path, State | P0 | UI | covered: `admin/admin-user-management.spec.ts` |
| R-21 | TC-ADM-003 | Cancel the delete, the user stays | Negative | P1 | UI | covered: `admin/admin-user-management.spec.ts` |
| R-17, R-20 | TC-ADM-004 | Disable an own user, the list shows "Disabled" after a reload | Happy path, State | P1 | UI | covered: `admin/admin-user-management.spec.ts` |
| R-10, INV-1 | TC-ADM-005 | Delete the logged-in user is refused | Permissions | P0 | UI | covered: `admin/admin-user-management.spec.ts` |
| R-2 | TC-ADM-006 | Find an own user by username in other letter case | Happy path | P1 | UI | covered: `admin/admin-user-search.spec.ts` |
| R-3 | TC-ADM-007 | Part of a username finds nothing | Negative | P2 | UI | missing |
| R-4 | TC-ADM-008 | Filter by role Admin | Happy path | P1 | UI | covered: `admin/admin-user-search.spec.ts` |
| R-5 | TC-ADM-009 | Employee Name typed, not picked | Negative | P2 | UI | missing |
| R-6 | TC-ADM-010 | Filter by a picked own employee | Happy path | P1 | UI | covered: `admin/admin-user-search.spec.ts` |
| R-7, INV-2 | TC-ADM-011 | Reset the filters | State | P2 | UI | missing |
| R-8 | TC-ADM-012 | Sort by Username descending | Happy path | P2 | UI | missing |
| R-9, INV-1 | TC-ADM-013 | Select all leaves out the logged-in user | Permissions | P2 | UI | missing |
| R-11 | TC-ADM-014 | Save the empty Add User form | Negative | P1 | UI | covered: `admin/admin-add-user-validation.spec.ts` |
| R-12 | TC-ADM-015 | Username 4 / 5 / 40 / 41 characters | Boundary | P1 | UI | covered: `admin/admin-add-user-validation.spec.ts` |
| R-13 | TC-ADM-016 | Username of only spaces | Boundary | P2 | UI | missing |
| R-14 | TC-ADM-017 | Taken username in other case and with spaces | Negative | P1 | UI | covered: `admin/admin-add-user-validation.spec.ts` |
| R-15 | TC-ADM-018 | Employee Name without a hint | Negative | P1 | UI | covered: `admin/admin-add-user-validation.spec.ts` |
| R-16 | TC-ADM-019 | Cancel Add User | Negative, State | P2 | UI | missing |
| R-17 | TC-ADM-020 | Change Password shows and hides the password fields | State | P2 | UI | missing |
| R-18 | TC-ADM-021 | Logged out: Admin module, Add User, Edit User | Permissions | P0 | UI | covered: `login/login-access.spec.ts` (with TC-LOG-016) |
| R-22 | TC-ADM-022 | Unknown user id | State | P2 | UI | missing (Blocked Q-4) |
| R-23, INV-2 | TC-ADM-023 | Username of only spaces in the search | Negative | P2 | UI | missing (Blocked Q-8, BUG-03) |

Risk rows: shared data (15) -> every case finds its own `QA-` user by username and never asserts totals (TC-ADM-013
compares with the rows it sees); leftover user (12) -> "Own system user" clean-up and the clean-up check; save flow
not seen (12) -> TC-ADM-001, 002, 003, 004 with (first run) steps; editing "Admin" (10) -> INV-3, TC-ADM-005 only
clicks Delete and expects the refusal; BUG-03 (10) -> TC-ADM-023; server checks (8) -> notes on 014-018; hints (8)
-> TC-ADM-010, 018.

## Test cases

### Common preconditions

#### Own system user
Cases that need an existing user create it before the test and delete it after, even when the test fails:
1. Own employee as in PIM ("Own employee", `ownEmployee` fixture): First Name `uniqueName()`, Last Name
   "QA-Employee", own 10-digit Employee Id, no middle name.
2. A user for it through Add User: User Role "ESS", Employee Name typed key by key and its hint picked, Status
   "Enabled", Username `uniqueName()` (16 characters, within 5-40), Password and Confirm Password one made-up test
   value made in the test (letters and a number, 7-64 characters; never a real account's password, never shown in
   reports).
3. Clean-up: delete the user, then the employee, through the app's API in fixture teardowns (the user API's delete
   was not seen: confirm the request when writing the tests; whether deleting the employee also deletes its user is
   not known, so delete both).
The clean-up check after a run: `GET /web/index.php/api/v2/admin/users?limit=200` has no `userName` starting with
`QA-`, and the PIM check finds no `QA-` employee.

#### Find a row
Rows are found by the user's own username (XPath on test data), never by position: other demo users add users.
Row actions by icon: Delete `.oxd-table-cell-actions button:has(.bi-trash)`, Edit `button:has(.bi-pencil-fill)`
(the order differs from PIM). Count `.orangehrm-horizontal-padding .oxd-text--span`.

#### Add User without saving
Validation cases (014-018) never complete a valid form, so Save is refused in the form. Username messages wait
for the server check (`GET /api/v2/admin/validation/user-name`, seen for 5+ characters): wait `TIMEOUT.response`
and use one fresh value at a time, as in PIM.

### Add, edit, delete

### TC-ADM-001 - Admin adds a system user for an employee and finds it in the list
- Priority: P0   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-19 (first run), R-6 (seen #5, #23)
- Status: Ready ((first run) steps confirmed by the first run 2026-12-17, 3 browsers)
- Existing test: covered: `tests/e2e/admin/admin-user-management.spec.ts` "Admin adds a system user for an employee and
  finds
  it in the list"
- Preconditions: own employee exists (see "Own system user" 1); on `/web/index.php/admin/saveSystemUser`.
- Test data: User Role "ESS", the own employee, Status "Enabled", Username `uniqueName()`, a test password in both
  password fields

| # | Action | Expected result |
|---|---|---|
| 1 | Look at the page title | "Add User" |
| 2 | Pick User Role "ESS", type the employee's First Name and pick its hint, pick Status "Enabled", type the Username, the password and the same password again, click Save | (first run) URL `/web/index.php/admin/viewSystemUsers` |
| 3 | Type the Username in the Username filter, click Search | Count "(1) Record Found" |
| 4 | Look at the row's User Role | "ESS" |
| 5 | Look at the row's Employee Name | "<First Name> QA-Employee" |
| 6 | Look at the row's Status | "Enabled" |

- Notes: the save toast is not checked (Q-9). Clean-up as in "Own system user" 3 (the user is made by the test,
  so its teardown must find it by username). Locators: form fields by position in `form.oxd-form .oxd-grid-item`
  (0 User Role, 1 Employee Name, 2 Status, 3 Username), `input[type="password"]` nth(0) / nth(1), Save
  `form.oxd-form button[type="submit"]`, title `.orangehrm-main-title`.

### TC-ADM-002 - Admin deletes a system user and it is gone from the list
- Priority: P0   Level: UI   Category: Happy path, State   Tag: @standard
- Rule: R-21, INV-4 (PIM #17, #34; first run)
- Status: Ready ((first run) steps confirmed by the first run 2026-12-17, 3 browsers)
- Existing test: covered: `tests/e2e/admin/admin-user-management.spec.ts` "Admin deletes a system user and it is gone
  from
  the list"
- Preconditions: own system user exists; on the System Users list, searched by its username ("(1) Record Found").
- Test data: the own user's username

| # | Action | Expected result |
|---|---|---|
| 1 | Click the row's Delete (trash) button | (first run) dialog title "Are you Sure?" |
| 2 | Look at the dialog text | (first run) "The selected record will be permanently deleted. Are you sure you want to continue?" |
| 3 | Click "Yes, Delete" | (first run) toast "Success" / "Successfully Deleted" |
| 4 | Reload, type the username in the Username filter, click Search | Count "No Records Found" |

- Notes: dialog `.oxd-dialog-sheet`, confirm `button.oxd-button--label-danger` (PIM; reuse `ConfirmDialog`).

### TC-ADM-003 - Admin cancels deleting a system user and it stays in the list
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-21 (PIM #17; first run)
- Status: Ready ((first run) step confirmed by the first run 2026-12-18, 3 browsers)
- Existing test: covered: `tests/e2e/admin/admin-user-management.spec.ts` "Admin cancels deleting a system user and it
  stays in the list"
- Preconditions: as TC-ADM-002.
- Test data: the own user's username

| # | Action | Expected result |
|---|---|---|
| 1 | Click the row's Delete (trash) button, then "No, Cancel" | (first run) the dialog closes: `.oxd-dialog-sheet` count 0 |
| 2 | Reload, type the username in the Username filter, click Search | Count "(1) Record Found" |

- Notes: cancel `.oxd-dialog-sheet button.oxd-button--ghost`.

### TC-ADM-004 - Admin disables a system user and the list shows it as disabled
- Priority: P1   Level: UI   Category: Happy path, State   Tag: @standard
- Rule: R-17 (seen #18), R-20 (PIM #32; first run)
- Status: Ready ((first run) step confirmed by the first run 2026-12-18, 3 browsers)
- Existing test: covered: `tests/e2e/admin/admin-user-management.spec.ts` "Admin disables a system user and the list
  shows it as disabled"
- Preconditions: own system user exists (Enabled); on the list, searched by its username.
- Test data: Status "Disabled"

| # | Action | Expected result |
|---|---|---|
| 1 | Click the row's Edit (pencil) button | Page title "Edit User" |
| 2 | Look at the Username field | the own username |
| 3 | Look at the Status | "Enabled" |
| 4 | Pick Status "Disabled", click Save | (first run) toast "Success" / "Successfully Updated" |
| 5 | Open the list, type the username in the Username filter, click Search | the row's Status "Disabled" |

- Notes: Edit URL `/web/index.php/admin/saveSystemUser/<id>`. Never on "Admin" (INV-3).

### Own user and search

### TC-ADM-005 - Admin cannot delete their own system user
- Priority: P0   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-10, INV-1 (seen #13)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-user-management.spec.ts` "Admin cannot delete their own system user"
- Preconditions: logged in as the main test user (username "Admin"); on the list, searched by Username "Admin"
  ("(1) Record Found").
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click the row's Delete (trash) button | Error toast title "Error" |
| 2 | Look at the toast text | "Cannot be deleted" |
| 3 | Look for a dialog | `.oxd-dialog-sheet` count 0 |
| 4 | Look at the count | "(1) Record Found" |

- Notes: error toast `.oxd-toast--error` (add to `AppToast`). Search first so the click hits the "Admin" row only.
  The test must never confirm anything on this row.

### TC-ADM-006 - Admin finds a system user by the username in other letter case
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-2 (seen #3)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-user-search.spec.ts` "Admin finds a system user by the username in
  other letter case"
- Preconditions: own system user exists; on the list.
- Test data: the own username in lower case (e.g. "qa-mxrq3dh5hxlly")

| # | Action | Expected result |
|---|---|---|
| 1 | Type the lower-case username in the Username filter, click Search | Count "(1) Record Found" |
| 2 | Look at the row's Username | the own username as saved (upper case "QA-") |

### TC-ADM-007 - Admin searching part of a username finds nothing
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-3 (seen #4)
- Status: Ready
- Existing test: missing
- Preconditions: on the list.
- Test data: "Adm" (part of the main test user's username "Admin", which always exists)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "Adm" in the Username filter, click Search | Count "No Records Found" |
| 2 | Look at the toast | title "Info", text "No Records Found" |
| 3 | Look at the rows | 0 rows |

- Notes: info toast `.oxd-toast--info` (`AppToast.infoTitle` / `infoMessage`).

### TC-ADM-008 - Admin filters the list by the Admin role
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-4 (seen #6)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-user-search.spec.ts` "Admin filters the list by the Admin role"
- Preconditions: on the list.
- Test data: User Role "Admin"

| # | Action | Expected result |
|---|---|---|
| 1 | Pick User Role "Admin", click Search | Count matches `(n) Records Found` (n >= 1: "Admin" itself) |
| 2 | Look at every row's User Role | each "Admin" |

- Notes: no total is asserted (shared data). Role select: filter `.oxd-grid-item` nth(1) `.oxd-select-text` ->
  `.oxd-select-dropdown [role="option"]` nth(1); option order "-- Select --", "Admin", "ESS".

### TC-ADM-009 - Admin cannot search by an employee name that was not picked from the hints
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-5 (seen #5)
- Status: Ready
- Existing test: missing
- Preconditions: on the list ("(n) Records Found").
- Test data: Employee Name `uniqueName()` (matches no employee)

| # | Action | Expected result |
|---|---|---|
| 1 | Type the name in the Employee Name filter (no hint picked), click Search | Under Employee Name: "Invalid" |
| 2 | Look at the count | unchanged: the same "(n) Records Found" as before the search |

- Notes: "not searched" is shown by the unchanged count; no request check needed.

### TC-ADM-010 - Admin finds the system users of a picked employee
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-6 (seen #5, #23)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-user-search.spec.ts` "Admin finds the system users of a picked
  employee"
- Preconditions: own system user exists; on the list.
- Test data: the own employee's First Name

| # | Action | Expected result |
|---|---|---|
| 1 | Type the First Name key by key in the Employee Name filter | one hint matching `^<First Name>\s+QA-Employee$` |
| 2 | Pick the hint, click Search | Count "(1) Record Found" |
| 3 | Look at the row's Username | the own username |

- Notes: hints `.oxd-autocomplete-dropdown [role="option"]`, show "Searching...." first (PIM): wait for the name.

### TC-ADM-011 - Admin resets the filters and sees all users again
- Priority: P2   Level: UI   Category: State   Tag: @standard
- Rule: R-7, INV-2 (seen #7)
- Status: Ready
- Existing test: missing
- Preconditions: on the list.
- Test data: Username "Adm"

| # | Action | Expected result |
|---|---|---|
| 1 | Type "Adm" in the Username filter, click Search | Count "No Records Found" |
| 2 | Click Reset | the Username filter is empty |
| 3 | Look at the count | matches `(n) Records Found` |
| 4 | Look at the rows | the first row is shown |

- Notes: Reset `.oxd-table-filter button.oxd-button--ghost` (`type="button"`, not `reset` as in PIM).

### TC-ADM-012 - Admin sorts the list by username descending
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-8 (seen #10)
- Status: Ready
- Existing test: missing
- Preconditions: on the list (sorted by Username ascending).
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click the Username header's sort icon, then "Descending" | the Username header's icon has the class `bi-sort-alpha-up` |
| 2 | Read the usernames of the rows | each is >= the next, comparing lower-case text by character code |

- Notes: seen order (#10, ascending): "Admin", "FMLName", "FMLName1", "Jobinsam@6742", ..., "shalu-04487d33",
  "shalu123", "Smith", "spider": letter case ignored, "-" before digits (character code), so no `localeCompare`
  (it ignores "-"). Sort items `.oxd-table-header-sort-dropdown-item` nth(0) Ascending / nth(1) Descending.

### TC-ADM-013 - Admin selecting all users cannot select their own user
- Priority: P2   Level: UI   Category: Permissions   Tag: @standard
- Rule: R-9, INV-1 (seen #12)
- Status: Ready
- Existing test: missing
- Preconditions: on the list (all users, n rows on the page).
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click the select-all checkbox in the header | Count "(n - 1) Records Selected" (n = the rows shown) |
| 2 | Look at the "Admin" row's checkbox | not checked |
| 3 | Look at the Delete Selected button | text "Delete Selected" |

- Notes: never click Delete Selected. Select all `.oxd-table-header [role="columnheader"]` nth(0)
  `.oxd-checkbox-input`; "Admin" row found by username; Delete Selected
  `.orangehrm-horizontal-padding button.oxd-button--label-danger`.

### Add User checks

### TC-ADM-014 - Admin cannot add a system user with an empty form
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-11 (seen #14)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-add-user-validation.spec.ts` "Admin cannot add a system user with an
  empty form"
- Preconditions: on `/web/index.php/admin/saveSystemUser`.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click Save | Under User Role: "Required" |
| 2 | Look under Employee Name | "Required" |
| 3 | Look under Status | "Required" |
| 4 | Look under Username | "Required" |
| 5 | Look under Password | "Required" |
| 6 | Look at the URL | still `/web/index.php/admin/saveSystemUser` |

- Notes: Confirm Password's message is not checked (Q-3). Messages `.oxd-input-group__message` in the field's
  `.oxd-input-group`.

### TC-ADM-015 - Admin cannot add a system user with a username shorter than 5 or longer than 40 characters
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-12 (seen #15)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-add-user-validation.spec.ts` "Admin cannot add a system user with a
  username shorter than 5 or longer than 40 characters"
- Preconditions: on Add User.
- Test data: "QA-a" (4), "QA-ab" (5), "QA-" + 37 x "a" (40), "QA-" + 38 x "a" (41)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "QA-a" in Username | Under Username: "Should be at least 5 characters" |
| 2 | Replace it with "QA-ab" | no message under Username |
| 3 | Replace it with the 40-character value | no message under Username |
| 4 | Replace it with the 41-character value | "Should not exceed 40 characters" |

- Notes: like PIM TC-PIM-015, the "no message" steps come right after a refused value so they prove the message
  went away. Server check after each change: wait `TIMEOUT.response`.

### TC-ADM-016 - Admin cannot add a system user whose username is only spaces
- Priority: P2   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-13 (seen #15)
- Status: Ready
- Existing test: missing
- Preconditions: on Add User.
- Test data: Username "     " (5 spaces)

| # | Action | Expected result |
|---|---|---|
| 1 | Type 5 spaces in Username, click Save | Under Username: "Required" |

### TC-ADM-017 - Admin cannot add a system user with a taken username in any letter case
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-14 (seen #16)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-add-user-validation.spec.ts` "Admin cannot add a system user with a
  taken username in any letter case"
- Preconditions: on Add User.
- Test data: "Admin", "admin", " Admin " (the main test user's username, which always exists)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "Admin" in Username | Under Username: "Already exists" |
| 2 | Replace it with "admin" | "Already exists" |
| 3 | Replace it with " Admin " | "Already exists" |

- Notes: the text differs from PIM's "Username already exists" (Q-2). Fresh form per value if the message lags.

### TC-ADM-018 - Admin cannot add a system user for an employee name that is not picked from the hints
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-15 (seen #17)
- Status: Ready
- Existing test: covered: `tests/e2e/admin/admin-add-user-validation.spec.ts` "Admin cannot add a system user for an
  employee name that is not picked from the hints"
- Preconditions: on Add User.
- Test data: Employee Name `uniqueName()` (matches no employee)

| # | Action | Expected result |
|---|---|---|
| 1 | Type the name key by key in Employee Name | the hint list shows "No Records Found" |
| 2 | Click the Username field | Under Employee Name: "Invalid" |

### TC-ADM-019 - Admin leaves Add User with Cancel and nothing is saved
- Priority: P2   Level: UI   Category: Negative, State   Tag: @standard
- Rule: R-16 (seen #22)
- Status: Ready
- Existing test: missing
- Preconditions: on Add User.
- Test data: Username `uniqueName()`

| # | Action | Expected result |
|---|---|---|
| 1 | Type the Username, click Cancel | URL `/web/index.php/admin/viewSystemUsers` |
| 2 | Type the Username in the Username filter, click Search | Count "No Records Found" |

- Notes: Cancel `form.oxd-form button.oxd-button--ghost`.

### TC-ADM-020 - Admin sees the password fields only while Change Password is ticked
- Priority: P2   Level: UI   Category: State   Tag: @standard
- Rule: R-17 (seen #19)
- Status: Ready
- Existing test: missing
- Preconditions: own system user exists; on its Edit User page.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Look for password fields | `input[type="password"]` count 0 |
| 2 | Tick "Change Password ?" | count 2 |
| 3 | Untick it | count 0 |

- Notes: checkbox `form.oxd-form .oxd-checkbox-input`. Nothing is saved.

### Access and errors

### TC-ADM-021 - Logged-out user who opens an Admin user page is taken to the login page
- Priority: P0   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-18 (seen #27)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-access.spec.ts` "Logged-out user who opens the Admin page is taken
  to the login page", "... the Add User page ...", "... the Edit User page ..." (the list: TC-LOG-016)
- Preconditions: logged out (empty session).
- Test data: `/web/index.php/admin/viewAdminModule`, `/web/index.php/admin/saveSystemUser`,
  `/web/index.php/admin/saveSystemUser/1`

| # | Action | Expected result |
|---|---|---|
| 1 | Open each URL | URL `/web/index.php/auth/login` |
| 2 | Look at the page | the login form's username field is visible |

- Notes: the 3 paths are in `protectedPages` of `login-access.spec.ts` (one test each), as TC-PIM-020.

### TC-ADM-022 - Admin who opens an unknown user id is told it does not exist
- Priority: P2   Level: UI   Category: State   Tag: @standard
- Rule: R-22
- Status: Blocked (Q-4)
- Existing test: missing
- Preconditions: on `/web/index.php/admin/saveSystemUser/999999`.
- Steps: open the URL; expected result open (Q-4). Seen now: an empty Edit User form, no message.

### TC-ADM-023 - Admin searching a username of only spaces sees a count that matches the list
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-23, INV-2 (bug BUG-03)
- Status: Blocked (Q-8); fails now (BUG-03)
- Existing test: missing
- Preconditions: on the list.
- Steps: type " " in the Username filter, click Search; expected result open (Q-8). Seen now: toast "Error" /
  "Invalid Parameter", 0 rows, the count still "(n) Records Found".

## Existing tests not in the matrix
None (the only Admin test, TC-LOG-016's System Users page, is in TC-ADM-021).

## Suggested automation order
1. P0: TC-ADM-005 (no data), TC-ADM-021 (no data), TC-ADM-001 (first run of the save flow: check the (first run)
   steps by hand), TC-ADM-002.
2. P1: 014, 015, 017, 018 (no data), 006, 008, 010, 003, 004.
3. P2: 007, 009, 011, 012, 013, 016, 019, 020.
4. Blocked: 022, 023 after the dev team's answers (Q-4, Q-8).

# Exploration: PIM (employees)

- Date: 2026-12-17   Environment: https://opensource-demo.orangehrmlive.com   Browser: Chromium, 1280x720 (see RISK
  on narrow windows)
- Users: main test user (Admin, saved session); logged out (script, fresh context)   Not explored: another role
  (ESS user - no saved session), login details on save (would create a user account), photo upload, the profile
  tabs other than Personal Details, Configuration pages and Reports beyond their URLs
- Charters:
  1. Explore the Employee List with the filters, sorting, paging, a reload and a direct link to discover what each
     filter does, the messages, and what is kept.
  2. Explore Add Employee with empty, spaces-only, maximum and maximum + 1 values, a taken Employee Id and the
     login-details part, saving blocked (requests aborted), to discover the field rules and exact messages.
  3. Explore creating, finding, editing and deleting one `QA-` employee (approved by the QA engineer) to discover the
     flow, the toasts and what stays after a reload.
  4. Explore the PIM menu (Configuration, Reports) and the logged-out view to map the pages and URLs.

## Summary
PIM holds the employee records: a filtered, sortable list (`/pim/viewEmployeeList`, 50 per page), Add Employee
with optional login details, and a profile with 10 tabs (`/pim/viewPersonalDetails/empNumber/<n>`). Add, edit and
delete work and show toasts; client checks give exact field messages (Required, 30/10/40/64 limits, taken Id and
username). Two likely bugs: a too-long Employee Id search shows "Invalid Parameter" with an empty table but the old
"(n) Records Found" count; a non-numeric employee number in the URL gives a server error (500). The demo list is
busy: other users added 12 employees during this session.

## How to get there
| Way in | URL | Notes (roles, logged-out behaviour) |
|---|---|---|
| Main menu PIM `.oxd-main-menu-item[href="/web/index.php/pim/viewPimModule"]` | `/web/index.php/pim/viewEmployeeList` | Admin; logged out -> `/web/index.php/auth/login` (#38) |
| Top bar "Add Employee" (3rd `.oxd-topbar-body-nav-tab`, `href="#"`), or the list's Add button | `/web/index.php/pim/addEmployee` | logged out -> login page |
| List row click, or the row's pencil button | `/web/index.php/pim/viewPersonalDetails/empNumber/<n>` | logged out -> login page |
| Top bar "Reports" (4th tab) | `/web/index.php/pim/viewDefinedPredefinedReports` | logged out -> login page |
| Top bar "Configuration" (1st tab, a dropdown) | `/pim/configurePim`, `/pim/listCustomFields`, `/pim/pimCsvImport`, `/pim/viewReportingMethods`, `/pim/viewTerminationReasons` | mapped only |
| API | `GET /web/index.php/api/v2/pim/employees` | logged out: 401 `{"error":{"status":401,"message":"Session expired"}}` |

## Screens and elements

### Employee List (`/web/index.php/pim/viewEmployeeList`) - screenshot `pim/01-employee-list.png`
Page title `.oxd-topbar-header-breadcrumb-module` "PIM"; filter card title `.oxd-table-filter-title` "Employee
Information". The filter inputs have no `name`: by position in `.oxd-table-filter .oxd-grid-item` (0-based).

| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Employee Name | text search with hints ("Type for hints...") | `.oxd-table-filter .oxd-grid-item` nth(0) `input` | partial match (`nameOrId`); a picked hint searches by `empNumber` |
| Name hints | dropdown of matching employees | `.oxd-autocomplete-dropdown [role="option"]` | "No Records Found" in the dropdown when nothing matches; shows after typing, not after `fill()` alone (#12) |
| Employee Id | exact match | nth(1) `input.oxd-input` | max 10 characters on the server, no message in the field (BUG-01) |
| Employment Status | select | nth(2) `.oxd-select-text` -> `.oxd-select-dropdown [role="option"]` | "-- Select --", Freelance, Full-Time Contract, Full-Time Permanent, Full-Time Probation, Part-Time Contract, Part-Time Internship |
| Include | select, default "Current Employees Only" | nth(3) `.oxd-select-text` | "Current Employees Only", "Current and Past Employees", "Past Employees Only" |
| Supervisor Name | text with hints | nth(4) `input` | not tried |
| Job Title, Sub Unit | selects | nth(5), nth(6) `.oxd-select-text` | not tried |
| Search | runs the search | `.oxd-table-filter button[type="submit"]` | |
| Reset | clears the filters and reloads the full list | `.oxd-table-filter button[type="reset"]` | |
| Add | opens Add Employee | `.orangehrm-header-container button` | |
| Record count | "(198) Records Found", "(1) Record Found", "No Records Found" | `.orangehrm-horizontal-padding .oxd-text--span` | with a row ticked: "(1) Record Selected" + Delete Selected |
| Column headers | Id, First (& Middle) Name, Last Name, Job Title, Employment Status, Sub Unit, Supervisor, Actions | `.oxd-table-header [role="columnheader"]` | 1st is the select-all checkbox |
| Sort | icon opens Ascending / Descending | header nth(n) `.oxd-table-header-sort-icon` -> `.oxd-table-header-sort-dropdown-item` nth(0) / nth(1) | default: First (& Middle) Name ascending (`bi-sort-alpha-down`); others `bi-arrow-down-up` |
| Rows | one card per employee | `.oxd-table-body .oxd-table-card`; cells `.oxd-table-cell` (2nd Id, 3rd first + middle, 4th last) | find our row by its `QA-` name, never by position |
| Row checkbox | selects the row | `.oxd-table-card input[type="checkbox"]` (ticked here with `check({ force: true })`; tests must not use `force`: try a click on its `.oxd-checkbox-input` first, not tried yet) | |
| Delete Selected | bulk delete | `.orangehrm-horizontal-padding button.oxd-button--label-danger` | not clicked |
| Edit / Delete | per row | `.oxd-table-cell-actions button` nth(0) (`.bi-pencil-fill`) / nth(1) (`.bi-trash`) | |
| Pagination | pages of 50 | `nav[aria-label="Pagination Navigation"] .oxd-pagination-page-item--page`; selected `--page-selected`; next `--previous-next` | |

### Delete dialog - screenshot `pim/04-delete-dialog.png`
| Element | What it does | Locator | Notes |
|---|---|---|---|
| Dialog | confirmation | `.oxd-dialog-sheet` | title "Are you Sure?", text "The selected record will be permanently deleted. Are you sure you want to continue?" |
| No, Cancel | closes, nothing deleted | `.oxd-dialog-sheet button.oxd-button--ghost` | |
| Yes, Delete | deletes | `.oxd-dialog-sheet button.oxd-button--label-danger` | sends `DELETE /api/v2/pim/employees` `{"ids":[<empNumber>]}` |
| × | closes | `.oxd-dialog-close-button` | |

### Add Employee (`/web/index.php/pim/addEmployee`) - screenshots `pim/06` to `pim/11`
Card title `.orangehrm-card-container h6` "Add Employee". Form `.orangehrm-card-container form`.

| Element | What it does | Locator (no visible text) | Notes |
|---|---|---|---|
| Photo | file picker | `input[type="file"].oxd-file-input`, button `.employee-image-action` | hint "Accepts jpg, .png, .gif up to 1MB. Recommended dimensions: 200px X 200px"; not tried |
| First Name | required, max 30 | `input[name="firstName"]` | placeholder "First Name" |
| Middle Name | optional, max 30 | `input[name="middleName"]` | |
| Last Name | required, max 30 | `input[name="lastName"]` | |
| Employee Id | optional, max 10, unique; pre-filled with the next free number (e.g. "0530", later "0692") | `.oxd-grid-2 .oxd-grid-item` first `input` | |
| Create Login Details | switch, shows the login fields | click its slider `.oxd-switch-wrapper .oxd-switch-input` (the checkbox `input[type="checkbox"]` under it shows the state; no `force` needed, seen when writing TC-PIM-014) | off by default |
| Username | required when on, 5-40, unique | `input[autocomplete="off"]:not([type="password"])` | |
| Status | Enabled (default) / Disabled | `input[type="radio"][value="1"]` / `[value="2"]` | |
| Password / Confirm Password | required when on, 7-64, needs a number | `input[type="password"]` nth(0) / nth(1) | strength chip `.orangehrm-password-chip` ("Very Weak" ... "Strong"); hint "For a strong password, please use a hard to guess combination of text with upper and lower case characters, symbols and numbers" |
| Required note | "* Required" | `.orangehrm-form-hint` | |
| Cancel | back to the list, nothing saved | `form button.oxd-button--ghost` | -> `/pim/viewEmployeeList` (#30) |
| Save | creates the employee | `form button[type="submit"]` | `POST /api/v2/pim/employees`, then opens the profile |

### Employee profile, Personal Details (`/web/index.php/pim/viewPersonalDetails/empNumber/<n>`) - `pim/05-personal-details.png`
| Element | What it does | Locator | Notes |
|---|---|---|---|
| Name header | first + last name (no middle) | `.orangehrm-edit-employee-name` | "QA-Pim-699719 QA-Explore" |
| Tabs | 10 tabs, each a link | `.orangehrm-tabs-item[href$="/empNumber/<n>"]`, active `.--active` | Personal Details, Contact Details (`/pim/contactDetails/...`), Emergency Contacts, Dependents, Immigration, Job, Salary, Report-to, Qualifications, Memberships |
| Name fields | as on Add | `input[name="firstName"]`, `middleName`, `lastName` | |
| Other fields | Employee Id, Other Id, Driver's License Number, License Expiry Date, Nationality, Marital Status, Date of Birth, Gender | no `name`; by position | date placeholder "yyyy-dd-mm" (QUESTION Q-2) |
| Save (Personal Details) | saves this section | `.orangehrm-edit-employee-content form` first `button[type="submit"]` | `PUT /api/v2/pim/employees/<n>/personal-details`; sections below: "Custom Fields", "Attachments" |

### Toasts
`.oxd-toast` with `.oxd-text--toast-title` and `.oxd-text--toast-message`; kind by class `oxd-toast--success`,
`--error`, `--info`; close `.oxd-toast-close`. They close by themselves after a few seconds.

## Flows

### Search
1. Employee Id "0295" -> Search -> "(1) Record Found", one row with Id "0295" (#4).
2. Employee Id "029" -> "No Records Found" and an info toast "Info" / "No Records Found" (#4, #5).
3. Employee Name "Amel" typed, no hint picked -> "(1) Record Found" (partial match) (#9).
4. Employee Name: type "Amel", pick the hint "Amelia  Brown" (two spaces: no middle name) -> searches by that
   employee's number -> "(1) Record Found" (#10).
5. Reset -> filters empty, "(198) Records Found", 50 rows (#6).

### Sort and pages
1. Last Name header sort -> Descending -> rows by last name Z-A, the Last Name icon `bi-sort-alpha-up`, First Name
   icon back to `bi-arrow-down-up` (#13).
2. Page 2 -> 50 more rows, page "2" selected, count unchanged (#14).
3. Reload -> back to page 1, First Name ascending, filters empty: nothing is kept, the URL has no parameters (#15).

### Add, edit, delete (one `QA-` employee, approved by the QA engineer)
1. Add Employee, First "QA-Pim-699719", Last "QA-Explore", Employee Id left as pre-filled "0692" -> Save ->
   `POST` 200, opens `/pim/viewPersonalDetails/empNumber/496`, header "QA-Pim-699719 QA-Explore" (#31). The save
   toast was not caught (the page is replaced right after Save).
2. Middle Name "QA-Mid" -> Save (Personal Details) -> toast "Success" / "Successfully Updated"; after a reload
   Middle Name is "QA-Mid" (#32).
3. List, Employee Name "QA-Pim-699719" -> "(1) Record Found", row: Id "0692", "QA-Pim-699719 QA-Mid",
   "QA-Explore", other columns empty (#33).
4. Trash -> "Yes, Delete" -> toast "Success" / "Successfully Deleted", "No Records Found" (#34).
5. Reload and search again -> "No Records Found"; `/pim/viewPersonalDetails/empNumber/496` -> "No Records Found"
   (#35).

## Rules and limits
| Rule | Value | How it was seen |
|---|---|---|
| First / Last Name | required; spaces only count as empty | "Required" (#18, #21) |
| First / Middle / Last Name | max 30 | 30 ok, 31 -> "Should not exceed 30 characters" (#20) |
| Employee Id (Add) | optional, max 10, unique (a trailing space is trimmed for the check) | 11 -> "Should not exceed 10 characters"; "0295" / "0295 " -> "Employee Id already exists" (#20, #22) |
| Employee Id (Add) | pre-filled with the next free number | "0530", later "0692" (#17, #31) |
| Username | required when login details are on; 5-40; unique | "abcd" -> "Should be at least 5 characters", 41 -> "Should not exceed 40 characters", "Admin" -> "Username already exists" (#25, #26) |
| Password | required; 7-64; at least 1 number | "abc" -> "Should have at least 7 characters", "abcdefgh" -> "Your password must contain minimum 1 number", 65 -> "Should not exceed 64 characters", 64 ok (#24, #27) |
| Confirm Password | must equal Password | "Passwords do not match" (#23) |
| Login Status | default Enabled | radio value 1 checked (#26) |
| Field messages | shown about 0.3-1 s after Save or a change | none at 300 ms, there at 1000 ms (#19) |
| Employee Id search | exact match; more than 10 characters -> API 422 | (#4, #5) |
| Name search | partial match on first/middle/last name or Id | (#9) |
| List | 50 per page; sort and page reset on reload | (#14, #15) |
| Unknown employee number | "No Records Found" in the page (HTTP 200) | `/empNumber/999999` (#36) |

## Messages
| When | Exact text | Where |
|---|---|---|
| Search with no match | "Info" / "No Records Found"; count "No Records Found" | toast + count |
| Search Employee Id longer than 10 | "Error" / "Invalid Parameter" | toast |
| One / many results | "(1) Record Found" / "(198) Records Found" | count |
| One row ticked | "(1) Record Selected" | count area |
| Required field empty | "Required" | under the field |
| Name too long | "Should not exceed 30 characters" | under the field |
| Employee Id too long | "Should not exceed 10 characters" | under the field |
| Employee Id taken | "Employee Id already exists" | under the field |
| Username too short / long / taken | "Should be at least 5 characters" / "Should not exceed 40 characters" / "Username already exists" | under the field |
| Password too short / long / no number | "Should have at least 7 characters" / "Should not exceed 64 characters" / "Your password must contain minimum 1 number" | under the field |
| Passwords differ | "Passwords do not match" | under Confirm Password |
| Personal Details saved | "Success" / "Successfully Updated" | toast |
| Employee deleted | "Success" / "Successfully Deleted" | toast |
| Delete confirmation | "Are you Sure?" / "The selected record will be permanently deleted. Are you sure you want to continue?" / "No, Cancel" / "Yes, Delete" | dialog |
| Unknown employee number | "No Records Found" | page |

## Session log
| # | Action / input | What happened | Tag |
|---|---|---|---|
| 1 | Open the list in a 929 px wide window | cards instead of a table, filter area hidden (`display: none`) | RISK |
| 2 | Same at 1280x720 | table, filters shown; "(198) Records Found", 50 rows, 4 pages | NOTE |
| 3 | Employee Id "QA-none-0000" (12) -> Search | API 422, toast "Error" / "Invalid Parameter", empty table, count still "(198) Records Found" | BUG |
| 4 | Employee Id "QAZZ0000", "QA-0", 10 x "Z", "029" | 200, "No Records Found" + toast "Info" / "No Records Found"; "0295" -> "(1) Record Found" | NOTE |
| 5 | Employee Id 11 x "Z" | 422 "Invalid Parameter" | NOTE |
| 6 | Reset | fields empty, "(198) Records Found" again | NOTE |
| 7 | Type "Amel" in Employee Name | hint "Amelia  Brown" in `.oxd-autocomplete-dropdown` | NOTE |
| 8 | Type "QA-nobody-xyz" | hint list shows "No Records Found" | NOTE |
| 9 | Search "Amel" without a hint | `nameOrId=Amel`, "(1) Record Found" | IDEA |
| 10 | Pick the hint, Search | field "Amelia  Brown", request by `empNumber=116`, "(1) Record Found" | NOTE |
| 11 | Reload after a search | filters empty, full list | NOTE |
| 12 | `fill()` the name or username field | sometimes no hint / stale message until typed key by key | RISK |
| 13 | Last Name sort -> Descending | Z-A by last name, icons updated | IDEA |
| 14 | Page 2 | `offset=50`, page 2 selected, count unchanged | NOTE |
| 15 | Reload on page 2 sorted | page 1, First Name ascending | NOTE |
| 16 | Include options; "Current and Past Employees" | 3 options; 198 both ways (no past employees seen) | NOTE |
| 17 | Trash on a row -> "No, Cancel" | dialog texts as in Messages; dialog closed, count unchanged | NOTE |
| 18 | Tick a row | "(1) Record Selected", "Delete Selected"; untick -> count back | NOTE |
| 19 | Add, Save empty | after ~1 s "Required" under First and Last Name, `oxd-input--error` | NOTE |
| 20 | 30 / 31 characters in the names, 10 / 11 in Employee Id | 30 and 10 ok; 31 / 11 -> "Should not exceed 30 / 10 characters" | IDEA |
| 21 | Names "   " -> Save | "Required" | NOTE |
| 22 | Employee Id "0295" and "0295 " | "Employee Id already exists" | IDEA |
| 23 | Create Login Details on, Save empty | "Required" (Username, Password), "Passwords do not match" | NOTE |
| 24 | Password "abc", "abcdefgh" | "Should have at least 7 characters", "Your password must contain minimum 1 number"; chip "Very Weak" | NOTE |
| 25 | Username "abc", "abcd", 40, 41 characters | 5-40 rule with the texts above | NOTE |
| 26 | Username "Admin" | "Username already exists"; Status default Enabled | NOTE |
| 27 | Password 64 / 65 on a fresh form (4 runs) | 64 ok, 65 "Should not exceed 64 characters"; in a quick sequence on one form the message lagged a value | RISK |
| 28 | Personal Details of another employee (read only) | 10 tabs, date placeholder "yyyy-dd-mm" | QUESTION |
| 29 | Configuration menu, Reports | 5 pages (URLs above); Reports "(4) Records Found" | NOTE |
| 30 | Add: type a name, Cancel | back to the list, nothing saved | NOTE |
| 31 | Add "QA-Pim-699719" "QA-Explore", Id "0692" | 200, profile `/empNumber/496`; save toast not caught | NOTE |
| 32 | Middle Name "QA-Mid" -> Save, reload | "Successfully Updated", kept | IDEA |
| 33 | Search the new name in the list | one row: "0692", "QA-Pim-699719 QA-Mid", "QA-Explore" | IDEA |
| 34 | Trash -> "Yes, Delete" | "Successfully Deleted", "No Records Found" | IDEA |
| 35 | Search again after a reload; open its profile URL | "No Records Found" both | NOTE |
| 36 | `/empNumber/999999` | page shows "No Records Found" (HTTP 200) | NOTE |
| 37 | `/empNumber/abc` | HTTP 500, blank page | BUG |
| 38 | Logged out: list, add, profile, reports; API | all -> `/web/index.php/auth/login`; API 401 "Session expired" | NOTE |
| 39 | #3 three more times, fresh list each time | 422 + empty table + "(208)", "(209)", "(210) Records Found" | BUG / RISK |

## Findings
- BUG-01 (Low, in `bug-reports.md`; retested in Chromium and Firefox): **a failed Employee Id search keeps the old
  record count.** Steps: Employee List, Employee
  Id with 11 or more characters (e.g. "ZZZZZZZZZZZ"), Search. Expected: the count matches the empty table ("No
  Records Found", as for any other search without a match) or the field says the Id is too long (the Add form says
  "Should not exceed 10 characters"). Actual: toast "Error" / "Invalid Parameter", no rows, count still "(n) Records
  Found". 4 of 4 times (#3, #39). Screenshots `pim/02-search-no-records.png`, `pim/14-long-id-stale-count.png`.
- BUG-02 (Low, in `bug-reports.md`; retested in Chromium and Firefox): **a non-numeric employee number gives a
  server error.** Steps: open
  `/web/index.php/pim/viewPersonalDetails/empNumber/abc` logged in. Expected: like an unknown number ("No Records
  Found", #36) or a not-found page. Actual: HTTP 500 and a blank page (#37). Seen once.
- QUESTION Q-1: the Employee Id filter accepts more than 10 characters and only the server refuses them. Should the
  field limit or explain it, like the Add form? (Part of BUG-01.)
- QUESTION Q-2: date fields on the profile show the format "yyyy-dd-mm" (day before month). Intended, or a
  Localization setting changed by another demo user (see "Flakiness" in the project context)? Steps: open any
  employee's Personal Details, look at Date of Birth.
- QUESTION Q-3: which toast does Add Employee show on Save? It was not caught before the page changed to the
  profile; catch it in the test (wait for `.oxd-toast` right after Save) or ask.
- RISK: shared live data. 198 -> 210 employees in about 15 minutes (#39): never assert on totals, positions or
  other people's rows; find our `QA-` row by name.
- RISK: below about 1000 px width the list becomes cards and the filters are hidden (#1): tests run at 1280x720.
- RISK: the filter inputs have no `name`: locators by position inside `.oxd-table-filter .oxd-grid-item` (comment
  needed). Field messages appear ~1 s after Save and can lag fast changes (#19, #27): assert with `toHaveText` (it
  waits), one value per fresh form.
- RISK: name hints need typing (`pressSequentially`), not only `fill()` (#12).
- IDEA: P0 add an employee with only first and last name -> profile with the name header, then found in the list,
  then deleted (create-find-delete in one test, clean-up in `finally`).
- IDEA: edit Middle Name -> "Successfully Updated", kept after reload.
- IDEA: delete from the list -> "Successfully Deleted", "No Records Found" after a reload.
- IDEA: Add form messages: required, 30/31, Id 10/11, taken Id, login-details rules (no save).
- IDEA: search by exact Id and by partial name on our own `QA-` employee; Reset; sort of a column by the icon class.
- IDEA: logged-out redirect for the PIM URLs (extends TC-LOG-016).

## Coverage
| Charter | Status | Why |
|---|---|---|
| 1 Employee List | covered | Supervisor Name, Job Title, Sub Unit filters not tried; bulk delete not clicked |
| 2 Add Employee | covered | photo upload not tried; save with login details not done (would create a user account) |
| 3 Create, edit, delete | partial | one employee, Personal Details only; the Add save toast not caught; other tabs not edited |
| 4 PIM menu, logged out | partial | Configuration pages and Reports mapped (URLs, titles), not explored |

## Data and clean-up
Created: employee "QA-Pim-699719 QA-Mid QA-Explore", Id "0692", empNumber 496. Deleted: the same, through the list
(trash, "Yes, Delete"). Nothing else saved: the validation checks ran with every non-GET request to
`/api/v2/pim/employees` and `/api/v2/admin/users` aborted (none was sent). Clean-up check: API search (current and past) for
"QA-Pim", "QA-Explore", "QA-First", "QA-Cancel" -> 0 each; profile URL -> "No Records Found".

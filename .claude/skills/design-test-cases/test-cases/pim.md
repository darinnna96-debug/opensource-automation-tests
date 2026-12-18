# Test cases: PIM (employees)

- Date: 2026-12-17   Based on: explorations/pim.md (2026-12-17), bug-reports.md (BUG-01, BUG-02),
  .claude/qa-project-context.md; no product specification
- Status: approved by the QA engineer 2026-12-17; P0, P1 and the Ready P2 cases automated

## Summary
| | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| UI | 3 | 13 | 12 | 28 |
| Manual | 0 | 0 | 0 | 0 |

Covered: 25 (all P0 and P1, 9 P2)   Partly: 0   Missing: 3 (the Blocked P2 cases)   Blocked: 3 (TC-PIM-022, 023, 025)

Not designed (not explored): another role (ESS user, no saved session), saving with login details (creates a user
account), photo upload, the profile tabs other than Personal Details, Configuration and Reports pages, bulk delete.

## Rules
| ID | Rule | Source |
|---|---|---|
| R-1 | Add Employee with First and Last Name saves and opens `/web/index.php/pim/viewPersonalDetails/empNumber/<n>`; the name header shows "<first> <last>" | seen #31 |
| R-2 | First and Last Name are required: "Required" under each after Save | seen #19 |
| R-3 | A name of only spaces counts as empty: "Required" | seen #21 |
| R-4 | First, Middle and Last Name: max 30; 31 -> "Should not exceed 30 characters" | seen #20 |
| R-5 | Employee Id (Add): max 10; 11 -> "Should not exceed 10 characters" | seen #20 |
| R-6 | Employee Id must be unique: "Employee Id already exists" | seen #22 |
| R-7 | Cancel on Add Employee goes to `/web/index.php/pim/viewEmployeeList` and saves nothing | seen #30 |
| R-8 | With Create Login Details on, Save with empty fields: "Required" under Username and Password, "Passwords do not match" under Confirm Password | seen #23 |
| R-9 | Username: 4 characters -> "Should be at least 5 characters"; 40 ok; 41 -> "Should not exceed 40 characters" | seen #25 |
| R-10 | Username must be unique: "Username already exists" | seen #26 |
| R-11 | Login Status is Enabled by default | seen #26 |
| R-12 | Password: fewer than 7 characters -> "Should have at least 7 characters" | seen #24 |
| R-13 | Password: 64 ok; 65 -> "Should not exceed 64 characters" | seen #27 |
| R-14 | Password without a number -> "Your password must contain minimum 1 number" | seen #24 |
| R-15 | Confirm Password different from Password -> "Passwords do not match" | seen #23 |
| R-16 | Employee Id search is an exact match: "(1) Record Found" and the row with that Id | seen #4 |
| R-17 | Employee Name search (typed, no hint) is a partial match on the name | seen #9 |
| R-18 | Name hints show "<first> <middle> <last>"; a picked hint searches for that employee | seen #7, #10 |
| R-19 | A search without a match: count "No Records Found" and toast "Info" / "No Records Found" | seen #4 |
| R-20 | Reset empties the filters and shows the whole list again ("(n) Records Found") | seen #6 |
| R-21 | The list shows 50 rows per page; the clicked page number is selected | seen #2, #14 |
| R-22 | A column sorts by its header icon: Ascending / Descending; the icon changes (`bi-sort-alpha-down` / `bi-sort-alpha-up`) | seen #13 |
| R-23 | Saving Personal Details: toast "Success" / "Successfully Updated"; the value stays after a reload | seen #32 |
| R-24 | Delete opens "Are you Sure?" / "The selected record will be permanently deleted. Are you sure you want to continue?"; "No, Cancel" closes it and deletes nothing | seen #17 |
| R-25 | "Yes, Delete": toast "Success" / "Successfully Deleted", count "No Records Found" for that search | seen #34 |
| R-26 | Ticking a row: "(1) Record Selected" and a Delete Selected button | seen #18 |
| R-27 | An employee number that does not exist: the page shows "No Records Found" | seen #36 |
| R-28 | Logged out, PIM pages (list, Add Employee, profile, Reports) go to `/web/index.php/auth/login` | seen #38 |
| R-29 | After a search the count matches the table (broken by a too-long Employee Id) | bug BUG-01; expected text open (Q-1) |
| R-30 | A non-numeric employee number in the URL does not give a server error | bug BUG-02; expected page open (Q-5) |

## Invariants
| ID | Must always hold | Source |
|---|---|---|
| INV-1 | A deleted employee is gone everywhere: list search, its profile URL | seen #34, #35 |
| INV-2 | The record count matches the rows shown | seen #4, #6; broken: BUG-01 |
| INV-3 | Tests change only their own `QA-` employees, never other people's rows (shared, growing demo data) | qa-project-context "Test accounts", seen #39 |

## Risks
| Risk | Impact | Probability | Score | Source |
|---|---|---|---|---|
| Other demo users add and change employees all the time: totals, positions and other rows are not stable (198 -> 384 in a day) | 3 | 5 | 15 | seen #39, BUG-01 retest |
| A test fails before its delete and leaves a `QA-` employee | 3 | 3 | 9 | qa-project-context "Test data" |
| The pre-filled Employee Id is the next free number: two parallel tests (or another demo user) can get the same one, and the later save says "Employee Id already exists" | 3 | 3 | 9 | seen #17, #22, #31 (Id moved from "0530" to "0692" within the session); happened in the first test run ("0780" twice) |
| Add / find / delete broken (main flow) | 4 | 2 | 8 | seen #31-#35 |
| Field messages appear ~1 s after Save and lag fast changes: a check reads the old message | 2 | 4 | 8 | seen #19, #27 |
| Name hints appear only when typed key by key, not after `fill()` | 2 | 4 | 8 | seen #12 |
| A failed Employee Id search shows the old count | 2 | 5 | 10 | BUG-01 |
| Below ~1000 px width the list becomes cards and the filters are hidden | 2 | 2 | 4 | seen #1 |
| Another demo user switches the UI language (texts fail) | 3 | 2 | 6 | qa-project-context "Flakiness" |

## Questions
| ID | Question | Blocks |
|---|---|---|
| Q-1 | Employee Id filter longer than 10 characters (BUG-01): should the field say "Should not exceed 10 characters" like the Add form, or the result say "No Records Found"? | TC-PIM-022 |
| Q-2 | Date fields on the profile show "yyyy-dd-mm": intended, or a Localization setting changed by another demo user? | none now (no date case yet) |
| Q-3 | Which toast does Add Employee show on Save? (not caught: the page changes right after Save) | none (TC-PIM-001 does not check it; add the step when known) |
| Q-4 | How does the list sort last names: case-insensitive? where do empty names and digits go? ("User", "user", "User" seen next to each other) | TC-PIM-025 |
| Q-5 | What should `/pim/viewPersonalDetails/empNumber/abc` show (BUG-02): "No Records Found" like an unknown number, or a not-found page? | TC-PIM-023 |
| Q-6 | Is a username of exactly 5 characters accepted? (4 refused and 8 accepted were seen) | none (TC-PIM-015 uses 4, 40, 41) |
| Q-7 | Is it intended that sort, page and filters are lost after a reload? | none (no case asserts it) |
| Q-8 | Can an Employee Id contain letters (e.g. "QA12345678")? Other employees' Ids with letters are in the list, but saving one was not tried. A `QA` Id would make leftovers easier to spot | none (tests use their own 10-digit Id, which saves fine) |

## Coverage matrix
| Rule | TC | Scenario | Category | Priority | Level | Existing test |
|---|---|---|---|---|---|---|
| R-1 | TC-PIM-001 | Add an employee, see the profile | Happy path | P0 | UI | covered: `pim/pim-add-employee.spec.ts` |
| R-16, R-17 | TC-PIM-002 | Find the employee by part of the name | Happy path | P1 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-16 | TC-PIM-003 | Find the employee by the exact Employee Id | Happy path | P1 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-19 | TC-PIM-004 | Search without a match | Negative | P2 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-23 | TC-PIM-005 | Edit the middle name, kept after reload | Happy path, State | P1 | UI | covered: `pim/pim-employee-profile.spec.ts` |
| R-25, INV-1 | TC-PIM-006 | Delete from the list, gone in search and profile | Happy path, State | P0 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-24 | TC-PIM-007 | Cancel the delete, employee stays | Negative | P1 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-2 | TC-PIM-008 | Save with empty names | Negative | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-3 | TC-PIM-009 | Names of only spaces | Boundary | P2 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-4 | TC-PIM-010 | Names 30 / 31 characters | Boundary | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-5 | TC-PIM-011 | Employee Id 10 / 11 characters | Boundary | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-6 | TC-PIM-012 | Employee Id already used | Negative | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-7 | TC-PIM-013 | Cancel Add Employee | Negative, State | P2 | UI | covered: `pim/pim-add-employee.spec.ts` |
| R-8, R-11 | TC-PIM-014 | Login details required, Status default | Negative | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-9 | TC-PIM-015 | Username 4 / 40 / 41 characters | Boundary | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-10 | TC-PIM-016 | Username already used | Negative | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-12, R-13 | TC-PIM-017 | Password 3 / 64 / 65 characters | Boundary | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-14 | TC-PIM-018 | Password without a number | Negative | P2 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-15 | TC-PIM-019 | Passwords do not match | Negative | P1 | UI | covered: `pim/pim-add-employee-validation.spec.ts` |
| R-28 | TC-PIM-020 | Logged out: Add Employee, profile, Reports | Permissions | P0 | UI | covered: `login/login-access.spec.ts` (with TC-LOG-016) |
| R-27 | TC-PIM-021 | Unknown employee number | State | P2 | UI | covered: `pim/pim-employee-profile.spec.ts` |
| R-29, INV-2 | TC-PIM-022 | Employee Id search longer than 10 | Negative | P2 | UI | missing (Blocked Q-1, BUG-01) |
| R-30 | TC-PIM-023 | Non-numeric employee number | Error handling | P2 | UI | missing (Blocked Q-5, BUG-02) |
| R-18 | TC-PIM-024 | Pick an employee from the name hints | Happy path | P2 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-22 | TC-PIM-025 | Sort by last name descending | Happy path | P2 | UI | missing (Blocked Q-4) |
| R-21 | TC-PIM-026 | Go to page 2 | Happy path | P2 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-20, INV-2 | TC-PIM-027 | Reset the filters | State | P2 | UI | covered: `pim/pim-employee-list.spec.ts` |
| R-26 | TC-PIM-028 | Tick an employee row | Happy path | P2 | UI | covered: `pim/pim-employee-list.spec.ts` |

Risk rows: shared data (15) -> every case finds its own `QA-` employee by name (002, 003, 006, 007, 028) and never
asserts totals; leftover data (9) -> clean-up in every case that creates (see "Own employee"); same pre-filled Id
(9) -> own 10-digit Id in TC-PIM-001 and "Own employee"; main flow (8) -> TC-PIM-001, 006; messages lag (8) ->
notes on 008-019; hints (8) -> TC-PIM-024; BUG-01 (10) -> TC-PIM-022.

## Test cases

### Common preconditions

#### Own employee
Cases that need an existing employee create their own before the test and delete it after, even when the test
fails: First Name `uniqueName()` (e.g. "QA-mxrq3dh5hxlly"), Last Name "QA-Employee", its own 10-digit Employee Id
(`uniqueEmployeeId()`). Created through Add Employee with the saved session (`ownEmployee` fixture), deleted
through the app's API by the `employeeFirstName` fixture's teardown, which has its own time also after a test
timeout. Middle Name empty unless the case says so.
The Id the app fills in is not used: in the first run two tests got the same pre-filled "0780" at the same moment
and the later save failed with "Employee Id already exists" (risk 9 seen). A 10-digit own Id saves fine (3 browsers).

#### Add Employee without saving
Validation cases (008-019) never complete a valid form: a required name is empty or a value is invalid, so Save is
refused in the form. Field messages appear about 1 s after Save or a change (seen #19): wait for the message text,
and use a fresh page for each value when a step follows another quickly (seen #27). The server takes part: Save
shows no message until the Employee Id check (`/core/validation/unique`) answers, and Username and Password changes
wait for the server's check (`POST /auth/public/validation/password`); seen 1.5-3.2 s, more under load, so these
checks wait `TIMEOUT.response` (seen when writing the P2 tests). Passwords and usernames are
made-up `QA` / test strings, never a real account's password, and never saved.

### Add

### TC-PIM-001 - User adds an employee with a first and last name and sees their profile
- Priority: P0   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-1 (seen #31)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee.spec.ts` "User adds an employee with a first and last name
  and sees their profile"
- Preconditions: logged in as the main test user (saved session); on `/web/index.php/pim/addEmployee`.
- Test data: First Name `uniqueName()`, Last Name "QA-Employee", Employee Id `uniqueEmployeeId()` (10 digits; the
  pre-filled Id clashes between parallel runs, see "Own employee")

| # | Action | Expected result |
|---|---|---|
| 1 | Look at the card title | "Add Employee" |
| 2 | Type the First Name, the Last Name and the Employee Id, and click Save | URL matches `/web/index.php/pim/viewPersonalDetails/empNumber/<number>` |
| 3 | Look at the name header | "<First Name> QA-Employee" |
| 4 | Look at the First Name field | the typed First Name |
| 5 | Look at the Last Name field | "QA-Employee" |

- Notes: delete the employee after the test, in a fixture's teardown (a `finally` in the test ran out of time on a
  slow demo and left the employee: review pim-2026-12-17 finding 1). The save toast is not checked (Q-3). Typed
  values are not checked before Save (that only tests typing: review finding 5).
  Locators: card title `.orangehrm-card-container h6`, `input[name="firstName"]`, `input[name="lastName"]`, Save
  `.orangehrm-card-container form button[type="submit"]`, header `.orangehrm-edit-employee-name`.

### TC-PIM-008 - User cannot add an employee without a first and last name
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-2 (seen #19)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot add an employee without a first and last name"
- Preconditions: on `/web/index.php/pim/addEmployee`, all fields as loaded.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click Save | Under First Name: "Required" |
| 2 | Look under Last Name | "Required" |
| 3 | Look at the First Name field | has the class `oxd-input--error` |
| 4 | Look at the URL | still `/web/index.php/pim/addEmployee` |

- Notes: messages `.oxd-input-group__message` inside the field's `.oxd-input-group`.

### TC-PIM-009 - User cannot add an employee whose names are only spaces
- Priority: P2   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-3 (seen #21)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot add an employee whose names are only spaces"
- Preconditions: on `/web/index.php/pim/addEmployee`.
- Test data: First Name "   ", Last Name "   " (three spaces each)

| # | Action | Expected result |
|---|---|---|
| 1 | Type three spaces in First Name and in Last Name, click Save | Under First Name: "Required" |
| 2 | Look under Last Name | "Required" |
| 3 | Look at the URL | still `/web/index.php/pim/addEmployee` |

### TC-PIM-010 - User cannot add an employee with a name longer than 30 characters
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-4 (seen #20)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot add an employee with a name longer than 30 characters"
- Preconditions: on `/web/index.php/pim/addEmployee`.
- Test data: 30 characters "QA" + 28 x "q"; 31 characters "QA" + 29 x "q"; Last Name empty (nothing can be saved)

| # | Action | Expected result |
|---|---|---|
| 1 | Type the 30-character value in First Name | No message under First Name |
| 2 | Type the 31-character value in First Name | Under First Name: "Should not exceed 30 characters" |
| 3 | Type the 31-character value in Middle Name | Under Middle Name: "Should not exceed 30 characters" |
| 4 | Type the 31-character value in Last Name | Under Last Name: "Should not exceed 30 characters" |

- Notes: inputs `input[name="firstName"]`, `middleName`, `lastName`. Wait for each message (they lag, seen #27).
  The test does step 2 before step 1 (approved by the QA engineer): after 31 characters, 30 must make the message go
  away; "no message" right after typing would pass before any check ran.

### TC-PIM-011 - User cannot add an employee with an Employee Id longer than 10 characters
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-5 (seen #20)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot add an employee with an Employee Id longer than 10 characters"
- Preconditions: on `/web/index.php/pim/addEmployee`; names empty.
- Test data: 10 characters "QA" + 8 digits of a timestamp; 11 characters the same + "9"

| # | Action | Expected result |
|---|---|---|
| 1 | Replace the Employee Id with the 10-character value | No message under Employee Id |
| 2 | Replace it with the 11-character value | Under Employee Id: "Should not exceed 10 characters" |

- Notes: Employee Id input `.orangehrm-card-container form .oxd-grid-2 .oxd-grid-item` first `input` (no `name`).
  The test does step 2 before step 1, as in TC-PIM-010 (approved by the QA engineer).

### TC-PIM-012 - User cannot add an employee with an Employee Id that already exists
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-6 (seen #22)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot add an employee with an Employee Id that already exists"
- Preconditions: own employee exists (see "Own employee"); on `/web/index.php/pim/addEmployee`.
- Test data: the own employee's Employee Id

| # | Action | Expected result |
|---|---|---|
| 1 | Replace the Employee Id with the own employee's Id | Under Employee Id: "Employee Id already exists" |

- Notes: never use another person's Id (INV-3).

### TC-PIM-013 - User leaves Add Employee with Cancel and nothing is saved
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-7 (seen #30)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee.spec.ts` "User leaves Add Employee with Cancel and nothing is saved"
- Preconditions: on `/web/index.php/pim/addEmployee`.
- Test data: First Name `uniqueName()` (the `employeeFirstName` fixture), Last Name "QA-Employee"

| # | Action | Expected result |
|---|---|---|
| 1 | Type the First Name and the Last Name, click Cancel | URL `/web/index.php/pim/viewEmployeeList` |
| 2 | Type the First Name in Employee Name, click Search | Count: "No Records Found" |

- Notes: Cancel `.orangehrm-card-container form button.oxd-button--ghost`. If step 2 finds a row, delete it (the
  `employeeFirstName` fixture's teardown does).

### TC-PIM-014 - User must fill in a username and password when creating login details
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-8, R-11 (seen #23, #26)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User must fill in a username and password when creating login details"
- Preconditions: on `/web/index.php/pim/addEmployee`; names empty.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Switch Create Login Details on | Username, Status (Enabled radio), Password and Confirm Password are shown |
| 2 | Look at Status | Enabled (`input[type="radio"][value="1"]`) is checked |
| 3 | Click Save | Under Username: "Required" |
| 4 | Look under Password | "Required" |
| 5 | Look under Confirm Password | "Passwords do not match" |

- Notes: switch: click its slider `.oxd-switch-wrapper .oxd-switch-input` (works without `force`, seen when
  writing the test; the checkbox itself is hidden); Username
  `input[autocomplete="off"]:not([type="password"])`; Password / Confirm `input[type="password"]` nth(0) / nth(1).

### TC-PIM-015 - User cannot use a username shorter than 5 or longer than 40 characters
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-9 (seen #25)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot use a username shorter than 5 or longer than 40 characters"
- Preconditions: as TC-PIM-014 after step 3 (login details on, Save clicked with empty names).
- Test data: "abcd" (4); "QA" + 38 x "u" (40); "QA" + 39 x "u" (41)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "abcd" in Username, key by key | Under Username: "Should be at least 5 characters" |
| 2 | Replace it with the 40-character value | No message under Username |
| 3 | Replace it with the 41-character value | Under Username: "Should not exceed 40 characters" |

- Notes: 5 exactly was not seen (Q-6). Type key by key: `fill()` alone sometimes left the old message (#12).

### TC-PIM-016 - User cannot use a username that already exists
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-10 (seen #26)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot use a username that already exists"
- Preconditions: as TC-PIM-014 after step 3.
- Test data: the main test account's username (`TEST_USER_EMAIL`)

| # | Action | Expected result |
|---|---|---|
| 1 | Type the main account's username in Username | Under Username: "Username already exists" |

### TC-PIM-017 - User cannot set a password shorter than 7 or longer than 64 characters
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-12, R-13 (seen #24, #27)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot set a password shorter than 7 or longer than 64 characters"
- Preconditions: as TC-PIM-014 after step 3; a fresh page for each length (messages lag, seen #27).
- Test data: "abc"; "Qa1" + 61 x "q" (64); "Qa1" + 62 x "q" (65)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "abc" in Password | Under Password: "Should have at least 7 characters" |
| 2 | On a fresh form, type the 64-character value in Password, press Tab | No message under Password |
| 3 | On a fresh form, type the 65-character value in Password, press Tab | Under Password: "Should not exceed 64 characters" |

- Notes: the test uses one form, "abc", then 65, then 64 characters (approved by the QA engineer): every check waits for
  the message, so fresh forms are not needed, and after 65 the message must go away for 64.

### TC-PIM-018 - User cannot set a password without a number
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-14 (seen #24)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User cannot set a password without a number"
- Preconditions: as TC-PIM-014 after step 3.
- Test data: "abcdefgh"

| # | Action | Expected result |
|---|---|---|
| 1 | Type "abcdefgh" in Password | Under Password: "Your password must contain minimum 1 number" |

### TC-PIM-019 - User sees an error when the two passwords do not match
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-15 (seen #23)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-add-employee-validation.spec.ts` "User sees an error when the two passwords do not match"
- Preconditions: as TC-PIM-014 after step 3.
- Test data: Password "QAfake-1x", Confirm Password "QAfake-1y"

| # | Action | Expected result |
|---|---|---|
| 1 | Type "QAfake-1x" in Password and "QAfake-1y" in Confirm Password | Under Confirm Password: "Passwords do not match" |

- Notes: after the precondition's empty Save the message is already there (R-8), so the test first types
  "QAfake-1x" in both fields (the message goes away), then changes Confirm Password to "QAfake-1y".

### Find

### TC-PIM-002 - User finds an employee by part of their name
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-17, R-16 (seen #9)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User finds an employee by part of their name"
- Preconditions: own employee exists; on `/web/index.php/pim/viewEmployeeList`, table rows shown.
- Test data: the own employee's First Name without its last 3 characters

| # | Action | Expected result |
|---|---|---|
| 1 | Type the partial name in Employee Name, press Escape, click Search | Count: "(1) Record Found" |
| 2 | Look at the row's First (& Middle) Name cell | the own employee's First Name |
| 3 | Look at the row's Last Name cell | "QA-Employee" |
| 4 | Look at the row's Id cell | the own employee's Employee Id |

- Notes: Employee Name `.oxd-table-filter .oxd-grid-item` nth(0) `input` (position: no `name`); Search
  `.oxd-table-filter button[type="submit"]`; count `.orangehrm-horizontal-padding .oxd-text--span`; rows
  `.oxd-table-body .oxd-table-card`, cells `.oxd-table-cell` nth(1) Id, nth(2) first + middle, nth(3) last.
  The partial name is unique to this run (timestamp), so exactly one row.

### TC-PIM-003 - User finds an employee by their exact Employee Id
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-16 (seen #4)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User finds an employee by their exact Employee Id"
- Preconditions: own employee exists; on the Employee List.
- Test data: the own employee's Employee Id

| # | Action | Expected result |
|---|---|---|
| 1 | Type the Employee Id in Employee Id, click Search | Count: "(1) Record Found" |
| 2 | Look at the row's Id cell | the own employee's Employee Id |
| 3 | Look at the row's First (& Middle) Name cell | the own employee's First Name |
| 4 | Replace the Employee Id with the same Id without its last digit, click Search | Count: "No Records Found" |

- Notes: Employee Id filter `.oxd-table-filter .oxd-grid-item` nth(1) `input`. Step 4 proves the exact match
  (R-16; "029" found nobody, seen #4): the own Id is unique, so steps 1-3 alone pass with a partial match too
  (review pim-2026-12-17-2 finding 3).

### TC-PIM-004 - User sees "No Records Found" when no employee matches the search
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-19 (seen #4)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User sees "No Records Found" when no employee matches the search"
- Preconditions: on the Employee List.
- Test data: Employee Name `uniqueName()` (a new `QA-` name, so nobody has it)

| # | Action | Expected result |
|---|---|---|
| 1 | Type the name, press Escape, click Search | Count: "No Records Found" |
| 2 | Look at the toast | title "Info", message "No Records Found" |
| 3 | Look at the table | 0 rows |

- Notes: toast `.oxd-toast--info`, `.oxd-text--toast-title`, `.oxd-text--toast-message`; read it right after
  Search (it closes by itself).

### TC-PIM-024 - User picks an employee from the name hints and finds only that employee
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-18 (seen #7, #10)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User picks an employee from the name hints and finds only that employee"
- Preconditions: own employee exists; on the Employee List.
- Test data: the own employee's First Name

| # | Action | Expected result |
|---|---|---|
| 1 | Type the First Name in Employee Name key by key | One hint: "<First Name> QA-Employee" |
| 2 | Click the hint | The field shows "<First Name> QA-Employee" |
| 3 | Click Search | Count: "(1) Record Found" |

- Notes: hints `.oxd-autocomplete-dropdown [role="option"]`; with no middle name the app shows two spaces between
  first and last name (seen #10), so compare with whitespace normalized. Key by key: `fill()` alone did not always
  open the hints (#12). The dropdown first shows a "Searching...." option, then the employees (seen when writing
  the test): wait for the expected hint, not for any option.

### TC-PIM-027 - User resets the Employee List filters
- Priority: P2   Level: UI   Category: State   Tag: @standard
- Rule: R-20 (seen #6)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User resets the Employee List filters"
- Preconditions: on the Employee List.
- Test data: Employee Id "QAZZ0000" (10 or fewer characters, matches nobody)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "QAZZ0000" in Employee Id, click Search | Count: "No Records Found" |
| 2 | Click Reset | Employee Id field is empty |
| 3 | Look at the count | matches `(<number>) Records Found` |
| 4 | Look at the table | at least one row |

- Notes: Reset `.oxd-table-filter button[type="reset"]`. Never assert the total (shared data, INV-3).

### TC-PIM-026 - User goes to the second page of the Employee List
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-21 (seen #14)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User goes to the second page of the Employee List"
- Preconditions: on the Employee List; the demo has more than 50 employees (seen 198-384).
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Look at page button "1" | has the class `oxd-pagination-page-item--page-selected` |
| 2 | Click page button "2" | page button "2" has `oxd-pagination-page-item--page-selected` |
| 3 | Look at page button "1" | no longer has that class |

- Notes: `nav[aria-label="Pagination Navigation"] .oxd-pagination-page-item--page` nth(0) / nth(1) (position).

### TC-PIM-025 - User sorts the Employee List by last name, Z to A
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-22 (seen #13)
- Status: Blocked (Q-4)
- Existing test: missing
- Preconditions: on the Employee List.
- Test data: none

| # | Action | Expected result |
|---|---|---|
| 1 | Click the Last Name sort icon, then Descending | The Last Name icon has the class `bi-sort-alpha-up` |
| 2 | Look at the Last Name cells of page 1 | in descending order by the rule of Q-4 |

- Notes: header `.oxd-table-header [role="columnheader"]` nth(3) `.oxd-table-header-sort-icon`, items
  `.oxd-table-header-sort-dropdown-item` nth(1). Step 2 needs the sort rule (case, empty names, digits).

### TC-PIM-022 - User is told when an Employee Id search is too long
- Priority: P2   Level: UI   Category: Negative   Tag: @standard
- Rule: R-29, INV-2 (bug: BUG-01)
- Status: Blocked (Q-1); fails now: BUG-01
- Existing test: missing
- Preconditions: on the Employee List.
- Test data: Employee Id "ZZZZZZZZZZZ" (11)

| # | Action | Expected result |
|---|---|---|
| 1 | Type "ZZZZZZZZZZZ" in Employee Id, click Search | the answer to Q-1 (a field message, or count "No Records Found") |
| 2 | Look at the table and the count | 0 rows and no "(n) Records Found" |

- Notes: today: toast "Error" / "Invalid Parameter" and the old count (BUG-01).

### Edit

### TC-PIM-005 - User changes an employee's middle name and it stays after a reload
- Priority: P1   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-23 (seen #32)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-profile.spec.ts` "User changes an employee's middle name and it stays after a reload"
- Preconditions: own employee exists; on its `/web/index.php/pim/viewPersonalDetails/empNumber/<n>`, the name fields
  loaded.
- Test data: Middle Name "QA-Mid"

| # | Action | Expected result |
|---|---|---|
| 1 | Type "QA-Mid" in Middle Name, click the Personal Details Save | Toast: title "Success", message "Successfully Updated" |
| 2 | Reload the page | Middle Name shows "QA-Mid" |

- Notes: Save `.orangehrm-edit-employee-content form` first `button[type="submit"]`; toast `.oxd-toast--success`.

### Delete

### TC-PIM-006 - User deletes an employee from the Employee List
- Priority: P0   Level: UI   Category: Happy path, State   Tag: @standard
- Rule: R-24, R-25, INV-1 (seen #17, #34, #35)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User deletes an employee from the Employee List"
- Preconditions: own employee exists; on the Employee List.
- Test data: the own employee's First Name and number

| # | Action | Expected result |
|---|---|---|
| 1 | Search the First Name | Count: "(1) Record Found" |
| 2 | Click the row's trash button | Dialog title "Are you Sure?" |
| 3 | Look at the dialog text | "The selected record will be permanently deleted. Are you sure you want to continue?" |
| 4 | Click "Yes, Delete" | Toast: title "Success", message "Successfully Deleted" |
| 5 | Look at the count | "No Records Found" |
| 6 | Reload, search the First Name again | Count: "No Records Found" |
| 7 | Open `/web/index.php/pim/viewPersonalDetails/empNumber/<own number>` | Page text "No Records Found" |

- Notes: the test deletes the employee itself; clean-up deletes it only if a step failed before step 4.
  Same locator for TC-PIM-021 step 2. Trash
  `.oxd-table-cell-actions button` nth(1); dialog `.oxd-dialog-sheet`, confirm `button.oxd-button--label-danger`.
  The profile's "No Records Found": `.oxd-layout-context .oxd-alert[role="alert"] .oxd-alert-content-text` (a
  warning alert, read on `/empNumber/999999` when writing the test).

### TC-PIM-007 - User cancels deleting an employee and it stays in the list
- Priority: P1   Level: UI   Category: Negative   Tag: @standard
- Rule: R-24 (seen #17)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User cancels deleting an employee and it stays in the list"
- Preconditions: own employee exists; on the Employee List, searched by its First Name ("(1) Record Found").
- Test data: the own employee's First Name

| # | Action | Expected result |
|---|---|---|
| 1 | Click the row's trash button | Dialog title "Are you Sure?" |
| 2 | Click "No, Cancel" | No dialog (`.oxd-dialog-sheet` count 0) |
| 3 | Look at the count | "(1) Record Found" |
| 4 | Reload, search the First Name again | Count: "(1) Record Found" |

- Notes: Cancel `.oxd-dialog-sheet button.oxd-button--ghost`.

### TC-PIM-028 - User ticks an employee row and sees the selection
- Priority: P2   Level: UI   Category: Happy path   Tag: @standard
- Rule: R-26 (seen #18)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-list.spec.ts` "User ticks an employee row and sees the selection"
- Preconditions: own employee exists; on the Employee List, searched by its First Name.
- Test data: the own employee's First Name

| # | Action | Expected result |
|---|---|---|
| 1 | Tick the row's checkbox | Text "(1) Record Selected" |
| 2 | Look next to it | Delete Selected button (`button.oxd-button--label-danger`) with the text "Delete Selected" |
| 3 | Untick the checkbox | Count: "(1) Record Found" |

- Notes: never click Delete Selected here. Checkbox: a click on the row's `.oxd-checkbox-input` ticks it, no
  `force` needed (seen when writing the test); area `.orangehrm-horizontal-padding`.

### Open by URL and access

### TC-PIM-020 - Logged-out user who opens a PIM page is taken to the login page
- Priority: P0   Level: UI   Category: Permissions   Tag: @critical
- Rule: R-28 (seen #38)
- Status: Ready
- Existing test: covered: `tests/e2e/login/login-access.spec.ts` "Logged-out user who opens the Add Employee page is
  taken to the login page", "... the employee profile page ...", "... the Employee Reports page ..." (with TC-LOG-016)
- Preconditions: logged out (fresh context).
- Test data: `/web/index.php/pim/addEmployee`, `/web/index.php/pim/viewPersonalDetails/empNumber/1`,
  `/web/index.php/pim/viewDefinedPredefinedReports`

| # | Action | Expected result |
|---|---|---|
| 1 | Open each URL | URL `/web/index.php/auth/login` |
| 2 | Look at the page | Login form `input[name="username"]` visible |
| 3 | Look for the top bar | No `.oxd-topbar-header` |

- Notes: extend the `protectedPages` list of TC-LOG-016 (one test per page). Employee number 1 is any number: the
  redirect happens before the employee is looked up (seen with 86).

### TC-PIM-021 - User who opens an employee number that does not exist sees "No Records Found"
- Priority: P2   Level: UI   Category: State   Tag: @standard
- Rule: R-27 (seen #36)
- Status: Ready
- Existing test: covered: `tests/e2e/pim/pim-employee-profile.spec.ts` "User who opens an employee number that does not exist sees "No Records Found""
- Preconditions: logged in.
- Test data: `/web/index.php/pim/viewPersonalDetails/empNumber/999999`

| # | Action | Expected result |
|---|---|---|
| 1 | Open the URL | URL stays `/web/index.php/pim/viewPersonalDetails/empNumber/999999` |
| 2 | Look at the page | Text "No Records Found" |

- Notes: 999999 is far above the numbers seen (up to 496); same locator note as TC-PIM-006 step 7. The test checks
  the URL after the text: the URL "stays" only means something once the page has loaded.

### TC-PIM-023 - User who opens an employee page with a non-numeric number sees no server error
- Priority: P2   Level: UI   Category: Error handling   Tag: @standard
- Rule: R-30 (bug: BUG-02)
- Status: Blocked (Q-5); fails now: BUG-02
- Existing test: missing
- Preconditions: logged in.
- Test data: `/web/index.php/pim/viewPersonalDetails/empNumber/abc`

| # | Action | Expected result |
|---|---|---|
| 1 | Open the URL | the answer to Q-5 (as TC-PIM-021, or a not-found page) |

- Notes: today: HTTP 500 and a blank page (BUG-02).

## Existing tests not in the matrix
- `tests/e2e/login/login-session.spec.ts` "User returns to the page they first opened after logging in" (TC-LOG-024)
  opens the Employee List and checks the title "PIM": a login case, no PIM row needed.

## Suggested automation order
1. P0: TC-PIM-001 (add), TC-PIM-006 (delete), TC-PIM-020 (logged out; extend TC-LOG-016). They also give the
   "own employee" fixture and its clean-up that the other cases use.
2. P1 find and edit: TC-PIM-002, 003, 005, 007.
3. P1 Add Employee validation: TC-PIM-008, 010, 011, 012, 014, 015, 016, 017, 019 (no data created).
4. P2: TC-PIM-004, 009, 013, 018, 021, 024, 026, 027, 028.
5. Blocked: TC-PIM-022 (Q-1), 023 (Q-5), 025 (Q-4) after the answers.

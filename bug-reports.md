# Bug Reports

Environment for all reports: OrangeHRM OS 5.9.1 public demo, `https://opensource-demo.orangehrmlive.com` (see
`.claude/qa-project-context.md` "Project"), QA test accounts. Last updated 2026-12-17.

`@known-bug` tests run non-blocking: in the Main gate's known-bug job (by hand: the "Known bugs" workflow), locally
with `npm run test:known-bugs`.

| ID | Title | Area | Severity (QA) | Dev priority | Status |
|---|---|---|---|---|---|
| BUG-01 | A too-long Employee Id search shows an empty list with the old record count | PIM | Low | - | Waiting for confirmation |
| BUG-02 | An employee page with a non-numeric number in the URL gives a server error | PIM | Low | - | Waiting for confirmation |
| BUG-03 | A username search of only spaces shows an empty list with the old record count | Admin | Low | - | Waiting for confirmation |

<!-- New bugs: a row above (status "Waiting for confirmation") and an entry below, before "## Open questions".
     Format: .claude/skills/report-bug/references/triage-and-format.md -->

## BUG-01: A too-long Employee Id search shows an empty list with the old record count

- **Area:** PIM Employee List, `/web/index.php/pim/viewEmployeeList` (found 2026-12-17 by exploration,
  `explorations/pim.md` #3, #39; Chromium, Firefox)
- **Severity:** Low (nothing is lost, but the count contradicts the empty table and the user is not told the Id is
  too long)

**Steps**
1. Open PIM > Employee List (the count shows e.g. "(384) Records Found").
2. Type an Employee Id of 11 or more characters, e.g. `ZZZZZZZZZZZ`, click Search.

**Expected:** the field or the result says why nothing is found, and the count matches the table: "No Records
Found" as for any other search without a match (exploration #4), or a field message like the Add Employee form's
"Should not exceed 10 characters" (exploration #20).

**Actual:** toast "Error" / "Invalid Parameter", no rows, the count still "(384) Records Found". The API answers
`422 {"error":{"status":"422","message":"Invalid Parameter","data":{"invalidParamKeys":["employeeId"]}}}`.
Always: 6 of 6 tries (4 in Chromium during exploration, 1 Chromium + 1 Firefox on retest).

**Test:** none yet (found by exploration; a case comes with `/design-test-cases pim`).

**Possible cause:** the filter field has no 10-character limit, the server refuses longer Ids, and the list keeps
the count of the last successful search.

**Suggested fix:** limit the Employee Id filter to 10 characters (with the same message as the Add form) and reset
the count when a search fails.

---

## BUG-02: An employee page with a non-numeric number in the URL gives a server error

- **Area:** PIM employee profile, `/web/index.php/pim/viewPersonalDetails/empNumber/<n>` (found 2026-12-17 by
  exploration, `explorations/pim.md` #37; Chromium, Firefox)
- **Severity:** Low (only reached by editing the URL; no data involved, but the user gets a blank error page)

**Steps**
1. Logged in, open `/web/index.php/pim/viewPersonalDetails/empNumber/abc`.

**Expected:** the same page as for an unknown number: `/empNumber/999999` loads the app and shows "No Records
Found" (exploration #36), or a not-found page.

**Actual:** HTTP 500 and an empty page in Chromium; Firefox shows its error page (`NS_ERROR_NET_ERROR_RESPONSE`).
`/empNumber/1a` and `/empNumber/999999` load normally (200). Always: 3 of 3 (Chromium twice, Firefox once).

**Test:** none yet (found by exploration).

**Suggested fix:** answer a non-numeric employee number like an unknown one (not found) instead of a server error.

---

## BUG-03: A username search of only spaces shows an empty list with the old record count

- **Area:** Admin > User Management, System Users list, `/web/index.php/admin/viewSystemUsers` (found 2026-12-17
  by exploration, `explorations/admin-user-management.md` #8; Chromium, Firefox)
- **Severity:** Low (nothing is lost, but the count contradicts the empty table and the user is not told why)

**Steps**
1. Open Admin > User Management (the count shows e.g. "(15) Records Found").
2. Type only a space (or several) in Username, click Search.

**Expected:** the count matches the table: the spaces are ignored and every user is listed (as an empty Username
does), or "No Records Found" as for any other search without a match (exploration #4).

**Actual:** toast "Error" / "Invalid Parameter", no rows, the count still "(15) Records Found". The API answers
`422 {"error":{"status":"422","message":"Invalid Parameter","data":{"invalidParamKeys":["username"]}}}`.
Always: 5 of 5 tries (3 in Chromium during exploration, 1 Chromium + 1 Firefox on retest).

**Test:** none yet (found by exploration; a case comes with `/design-test-cases admin-user-management`).

**Possible cause:** the filter sends the spaces as they are, the server refuses a blank username, and the list keeps
the count of the last successful search (as in BUG-01).

**Suggested fix:** trim the Username filter (blank = no filter) and reset the count when a search fails.

---

## Open questions

<!-- Q-NN: question (where it was seen, which test case it blocks) -->

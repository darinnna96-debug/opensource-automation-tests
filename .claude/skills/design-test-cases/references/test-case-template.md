# Test case template

Case format, area codes, the output document and the self-check.

## Area codes for IDs

`TC-<AREA>-<NNN>`, three digits, one sequence per area, never reused.

OrangeHRM main-menu modules (seen as Admin, explorations/login.md); paths under `/web/index.php`.

| Area | Code | Entry path |
|---|---|---|
| Login and session (login, logout, reset password, redirects) | LOG | `/auth/login` |
| My Info / user menu (own profile, Change Password) | USR | `/pim/viewMyDetails`, `/pim/updatePassword` |
| Admin | ADM | `/admin/viewAdminModule` |
| PIM | PIM | `/pim/viewPimModule` |
| Leave | LEV | `/leave/viewLeaveModule` |
| Time | TIM | `/time/viewTimeModule` |
| Recruitment | REC | `/recruitment/viewRecruitmentModule` |
| Performance | PRF | `/performance/viewPerformanceModule` |
| Dashboard | DSH | `/dashboard/index` |
| Directory | DIR | `/directory/viewDirectory` |
| Maintenance | MNT | `/maintenance/viewMaintenanceModule` |
| Claim | CLM | `/claim/viewClaimModule` |
| Buzz | BUZ | `/buzz/viewBuzz` |

New area: pick a short code (2-4 capitals) and add it here.

## One test case

```markdown
### TC-ITM-012 - User cannot create an item with a 2-character name
- Priority: P1   Level: UI   Category: Boundary   Tag: @standard
- Rule: R-4 (seen: exploration log #8; spec: "Name 3-30 characters")
- Status: Ready | Blocked (Q-2) | Fails now (BUG-xx)
- Existing test: missing | partly: <file> "<title>" (what is missing) | covered: <file> "<title>"
- Preconditions: logged in as the main test user; on `/items/new`.
- Test data: name "ab"

| # | Action | Expected result |
|---|---|---|
| 1 | Click NEW ITEM | "Create item" dialog opens, the name field is empty |
| 2 | Type "ab", click CREATE | Under the field: "Name must be at least 3 characters" |
| 3 | Look at the dialog | The dialog stays open; the list has no item "ab" |

- Notes: locators from the exploration document (`[role="dialog"] input[name="name"]`, `button[type="submit"]`).
```

Rules for a case:
- **Title** in user language; one behaviour.
- **Preconditions** say the user, the page and the state; **test data** gives exact values (names start with `QA-`).
- **One action and one expected result per step**; an expected result is something you can check exactly: a quoted
  text, a value, a URL, an attribute, a count, a state after reload.
- Name controls the way the user sees them (button text in capitals as shown), and give the text-free locator in
  Notes when the exploration has it.
- Clean-up is implied (every test deletes what it creates); mention it only when it is unusual.

## Short entry for a covered case

```markdown
### TC-LOG-003 - User logs in successfully with valid credentials
- Priority: P0   Level: UI   Rule: R-1   Status: Ready
- Existing test: covered: tests/e2e/login/login-submit.spec.ts "User logs in successfully with valid credentials"
```

## Output document

`.claude/skills/design-test-cases/test-cases/<feature>.md`:

```markdown
# Test cases: <Feature>

- Date: <YYYY-MM-DD>   Based on: explorations/<feature>.md (<date>), product spec (<date>), bug-reports.md
- Status: Draft - waiting for the QA engineer's review

## Summary
| | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| UI / Manual | ... |
Covered: n   Partly: n   Missing: n   Blocked: n

## Rules
| ID | Rule | Source |

## Invariants
| ID | Must always hold | Source |

## Risks
| Risk | Impact | Probability | Score | Source |

## Questions
| ID | Question | Blocks |

## Coverage matrix
| Rule | TC | Scenario | Category | Priority | Level | Existing test |

## Test cases
(grouped by flow: Create, Open, Rename, Delete, ..., each case in the format above)

## Existing tests not in the matrix
(tests that check something no rule covers - check whether the exploration missed it)

## Suggested automation order
1. ...
```

## Self-check before writing the file

Flag and fix every case where:
- an action is vague ("test the form", "click around") -> name the control and the action;
- test data is vague ("a name", "some value") -> exact value;
- an expected result cannot be checked exactly ("works", "is correct", "looks fine", "loads") -> quoted text,
  value, URL, attribute or count;
- a wait is unbounded ("wait a bit") -> say what to wait for (the table rows, the toast);
- one step has several expected results -> split it;
- an expected result has no source (`seen` / `spec` / `bug`) -> make it a QUESTION and mark the case Blocked;
- a UI case expects something only the server can show -> add the reason for the request check, or make it Manual.

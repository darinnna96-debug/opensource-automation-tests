# Review checklist

The standard is `CLAUDE.md` and `write-ui-tests/references/ui-patterns.md`.

## Severity

| Severity | Meaning | Examples |
|---|---|---|
| **High** | The test can pass when the feature is broken, can break other tests, or breaks a hard rule | a check that always passes; a missing expected result of the case; test data left behind; `waitForTimeout` or retries; an assertion changed to match a bug; `.env` / passwords in code |
| **Medium** | The test is weaker, slower or harder to keep than it should be | `toBeVisible` where an exact text exists; a duplicate of another test; locator by visible text; request check without a reason; no reload where the case says "saved" |
| **Low** | Readability and style | unclear title, long comment, naming that differs from the repo |

Verdict: **Approve** (no High/Medium), **Approve after fixes** (only Medium/Low), **Change needed** (any High).

## 1. Matches the test case

- [ ] The test's comment has the TC ID; the title is the case title.
- [ ] Every expected result of the case is asserted, with the same exact text/value; none is missing or weaker.
- [ ] Preconditions and test data are the case's (user, page, names `QA-...`).
- [ ] Nothing is asserted that the case (or its source) does not say - no invented expectations.
- [ ] A "Fails now" case keeps the correct expectation; `@known-bug` only if the bug is dev-confirmed.
- [ ] No other test already checks the same thing (grep the behaviour, not only the ID).

## 2. Assertions

- [ ] What the user sees is checked exactly: `toHaveText`, `toHaveURL`, `toHaveAttribute`, `toHaveCount(0)` for
  "gone"; `toBeVisible` only for things without text.
- [ ] **No check that always passes:** a locator found by a text and then asserted to have that text
  (`listedItem(name)` + `toHaveText(name)`), `toBeHidden` on a locator that may not exist at all as the only
  check, `expect(x).toBeTruthy()` on a locator.
- [ ] Persistence is checked after a reload where the case says "saved" / "kept".
- [ ] Request checks only for what the UI cannot show - with a one-line comment why.

## 3. Locators and page objects

- [ ] No `getByText`, `getByRole({ name })`, `getByLabel`, `hasText` to find elements.
- [ ] Locators use `data-testid`, attributes, component classes, structure, or XPath on test data; position-only
  has a comment; no generated ids.
- [ ] Locators live in page objects/components, with a short comment when not obvious; page objects do not `expect`.
- [ ] Scoped so a second copy cannot match.
- [ ] The locator exists in the real app (the run proves it; a new one never seen in the exploration is suspicious).

## 4. Data and isolation

- [ ] Every created item is deleted (a fixture, or `finally` with a checked delete); profile fields restored.
- [ ] Unique names (`uniqueName()`); anything without `QA-` is deleted by the test itself.
- [ ] Shared account state behind the right lock (`src/utils/account-lock.ts`).
- [ ] No dependency on other tests or their order; parallel-safe; serial only with a reason.
- [ ] No hard-coded ids or totals that change with data.

## 5. Reliability

- [ ] No `waitForTimeout`, no `toPass` retries, no `page.pause`, no `test.only`, no `force: true`.
- [ ] Waits are on elements or responses; slow first loads have a longer named timeout, not retries.
- [ ] Mocks only for the app's error handling (`page.route`), never to make a real flow pass.

## 6. Diagnostics and design

- [ ] One behaviour per test; a failure points to one cause.
- [ ] No `if`/`for` deciding what is checked (data-driven loops generate separate tests with their own titles).
- [ ] Assertions give a useful failure (exact expected value; a message on `expect(x, 'msg')` for plain values).
- [ ] Helpers/fixtures are small and used by more than one test; no assertions hidden in helpers.

## 7. Repo conventions

- [ ] Title in user language ("User can/cannot/sees ..."), present tense, no "should", no HTTP verbs unless they
  are the point.
- [ ] Every top-level describe has `@critical` / `@standard` / `@slow`.
- [ ] Comments: one or two short lines, what and why.
- [ ] File in the right place and named like its neighbours.

## 8. AI-written code

- [ ] Imports and methods exist (tsc proves it; also check the helper does what its name says).
- [ ] No invented locators, routes, messages or fields - each traces to the exploration, the spec or a dev answer.
- [ ] No generic data (`test@test.com`, "John Doe", "Lorem ipsum").
- [ ] Matches the style of the neighbouring tests (fixtures, page objects, helpers, assertion style).

## Examples

- Always passes: `expect(page.itemCard(NAME)).toHaveText(NAME)` - the card is found by that name. Better: assert
  another part of the card (its description, its date) by a text-free locator.
- Weak: `expect(passwordError).toBeHidden()` alone passes when the locator is wrong; add
  `toHaveAttribute('aria-invalid', 'false')` or the message the user does see.
- Unchecked clean-up: `finally { await deleteItem(id) }` that ignores a failed delete; check it (`expect.soft` on
  the answer, then that the item is gone).

## Report template

```markdown
# Test review: <feature> - <YYYY-MM-DD>

- Scope: <uncommitted changes | TC ids | files>   Files: <list>
- Verdict: Approve | Approve after fixes | Change needed
- Runs: tsc <ok>, eslint <ok>, Chromium <n passed / n failed>, Firefox <...>, WebKit <...>, clean-up check <clean>
- Does it fail: <test> -> failed on <assertion> (restored) | still passed (High)

## Findings
| # | Severity | File:line | What | Why | How to fix | Status |
|---|---|---|---|---|---|---|
| 1 | High | tests/e2e/login/x.spec.ts:42 | ... | ... | ... | open / fixed / skipped / not needed |

## Case coverage
| TC | Test | All expected results asserted? | Notes |

## Possible app bugs seen while running
- ...
```

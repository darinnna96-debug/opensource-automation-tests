---
name: write-ui-tests
description: >-
  Write Playwright UI (E2E) tests for approved test cases (TC-<AREA>-<NNN> from
  .claude/skills/design-test-cases/test-cases/<feature>.md): page objects with text-free locators, fixtures,
  exact UI assertions, clean-up, run on Chromium/Firefox/WebKit, then mark the cases as automated.
  Use when: "write UI tests for TC-LOG-010", "automate the test cases of <feature>".
  Not for exploring (explore-feature) or designing cases (design-test-cases).
argument-hint: <feature> <TC ids or "all ready">, e.g. "login TC-LOG-010 TC-LOG-013"
---

# Write UI tests

Request: **$ARGUMENTS** (feature + test case IDs; if missing, ask).

Turn approved UI test cases into Playwright tests that read like the case: the user's steps, then exact checks of
what the user sees.

## Rules (always)

- Only cases with Level UI and Status Ready (or "Fails now" with a bug ID) from
  `.claude/skills/design-test-cases/test-cases/<feature>.md`. Blocked cases are skipped and listed.
- Follow `CLAUDE.md` (it wins over this file): user-language titles, risk tag on every top-level describe,
  `@known-bug` only for bugs the dev team confirmed, no `waitForTimeout`, no retries, short comments, no test data
  left.
- **Assert in the UI:** exact text (`toHaveText`), URL (`toHaveURL`), attributes (`toHaveAttribute`), counts, and the
  same after a reload. `toBeVisible` only for things without text (a table, an icon). No check that always passes
  (a locator found by a text, then asserting that text). Request checks only for what the UI cannot show, with a
  one-line comment why.
- **Locators without visible text** (the UI language can change): `data-testid`, attributes (`name`, `type`, `href`,
  `role`, `aria-*`), component classes, structure, or XPath on test data. Position-only with a comment.
  Take them from the exploration document; put them in page objects, not in tests.
- A failing test is a possible bug: keep the expectation from the case, never change it to make the test pass.
- Do not commit, push, or edit `.env`. Never read `.env`.

## Steps

### 1. Read

1. The cases (IDs from the request) in the test-case document, and their rules and sources.
2. `.claude/skills/explore-feature/explorations/<feature>.md`: locators, exact texts, screenshots.
3. `.claude/qa-project-context.md` (accounts, locks, slow pages, known behaviour) and the existing code the case
   will use: `src/ui/pages/`, `src/ui/pages/components/`, `src/ui/fixtures/ui-fixtures.ts`, `src/ui/helpers/`, and
   the spec file the case belongs to in `tests/e2e/<area>/`.

### 2. Check that the test does not exist yet

The test-case document can be out of date, so check the code for every case before writing:
1. `grep -rn "TC-LOG-010" tests/` - the ID in a comment means it is already automated.
2. Search `tests/e2e/<area>/` for the same behaviour: the case title, its key texts (e.g. the expected message),
   the same page and action.
3. Decide per case and tell the user:
   - **exists, checks everything in the case** -> do not write it; add `// TC-LOG-010` to that test's comment and
     mark the case `covered` in the document;
   - **exists, checks part of it** -> extend that test (or add the missing checks) instead of writing a second one;
     say what was added;
   - **does not exist** -> write it.

### 3. Plan (show it before writing when it touches more than one spec or adds a page object)

For each case: the spec file (an existing `tests/e2e/<area>/<area>-<flow>.spec.ts` or a new one), the describe,
the page-object members to add, the fixtures and the data/locks it needs. Patterns in `references/ui-patterns.md`.

### 4. Write

- Page objects first: new members in the constructor with a one-line comment; methods return locators or do
  actions, never `expect`. Register new page objects as fixtures in `src/ui/fixtures/ui-fixtures.ts`.
- Then the test: `// TC-LOG-010: <one line>` above it, title = the case title, steps in the case's order,
  assertions inline in the test body (helpers only for clean-up or repeated setup).
- Data: names from `uniqueName()` (`src/ui/helpers/test-data.ts`, prefix `QA-`); every item a test creates is
  deleted after it (a fixture, or `finally` with a checked delete). Expected texts used by several tests in a
  `<area>-texts.ts` helper; waits from `TIMEOUT`.

### 5. Run and fix

1. `npx tsc --noEmit` and `npx eslint . --ext .ts`.
2. Check the test environment answers (`node scripts/wait-for-app.ts`), then the new tests on Chromium, then
   Firefox and WebKit: `npx playwright test <spec> --project=e2e-chromium -g "<title>"`. A failing login or slow
   page load means the environment is slow - see `references/ui-patterns.md` "When a test fails".
3. A test that fails for the right reason (the case says "Fails now") stays failing; one that fails for another
   reason gets fixed (locator, wait, data), not loosened.
4. The clean-up check must be clean (`.claude/qa-project-context.md` "Test data").

### 6. Record and stop

- In the test-case document, set each case's "Existing test" to `covered: <file> "<title>"` (status unchanged).
- Update "Current status" in `.claude/qa-project-context.md` (one line).
- Tell the user: tests written (file, title, TC), results per browser, failures and why, cases skipped (Blocked).
- Next step: `/review-tests <feature> <TC ids>` before committing.

## Done when

- Every requested Ready UI case has a test with its TC ID in a comment and the case title.
- No duplicates: a case that already had a test got its TC ID added (or the test extended), not a second test.
- `tsc`, `eslint` pass; the tests pass on Chromium, Firefox and WebKit (or fail only as the case says).
- `grep -rn "waitForTimeout\|getByText\|getByLabel\|getByRole(.*name\|toPass" tests/e2e src/ui` finds nothing new.
- The test-case document and the project status are updated; the accounts are clean.

## References

- `references/ui-patterns.md` - project layout, page objects and locators, fixtures and data, assertion patterns,
  mocking server errors, locks, timeouts, when a test fails (flake classes).

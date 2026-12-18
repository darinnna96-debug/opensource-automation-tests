---
name: review-tests
description: >-
  Review Playwright UI tests written by write-ui-tests (by default the uncommitted changes in tests/ and src/):
  check them against the repo rules, the test cases they automate and common test smells, run them, prove each new
  check can fail, write a report, and fix only the findings the QA engineer approves.
  Use when: "review the tests", "review TC-LOG-010", "check the new tests". Not for designing cases
  (design-test-cases) or writing tests (write-ui-tests).
argument-hint: <feature> <TC ids or files>, empty = all uncommitted test changes
---

# Review tests

Scope: **$ARGUMENTS** (empty = every uncommitted change in `tests/` and `src/`).

Find what makes a test wrong, weak, flaky or hard to read, and prove the checks really catch a failure.

## Rules (always)

- Every finding says **what** is wrong (file:line), **why** it matters, **how** to fix it, and a **severity**.
  "This test is bad" is not a finding.
- `CLAUDE.md` and the case's expected results are the standard. A test that fails because the app is wrong is not a
  test finding: keep the expectation, report the possible bug.
- Do not change code before the QA engineer approves the findings (except the temporary change of the "does it fail"
  check, which is always restored). Do not commit or push. Never read `.env`.

## Steps

### 1. Collect what to review

- Default: `git status --porcelain tests src` and `git diff -- tests src` (new files too).
- With TC IDs: `grep -rn "TC-LOG-010" tests/` and the code they use. With files: those files.
- For each test: its TC ID, the case in `.claude/skills/design-test-cases/test-cases/<feature>.md`, and the
  exploration document for the texts and locators.

### 2. Read and check

Go through `references/review-checklist.md` for every test and every changed page object, fixture or helper:
1. Matches the case: every expected result of the case is asserted, in the same order, with the case's exact texts;
   nothing asserted that the case does not say.
2. Repo rules: assertions, locators, data, tags, titles, comments.
3. Smells: reliability > diagnostics > design > readability; AI-written code (invented locators/imports, generic
   data, drift from the repo's style).
4. Duplicates: another test already checks the same behaviour.

### 3. Run and prove

1. `npx tsc --noEmit`, `npx eslint . --ext .ts`.
2. Run the tests (Chromium, then Firefox and WebKit), then the clean-up check (`.claude/qa-project-context.md`
   "Test data").
3. **Does it fail?** For each new or changed test, copy the file to the scratchpad, change one expected value in
   the test (e.g. one character of an expected text, a URL part, an attribute value), run only that test, confirm
   it fails on that assertion, then restore the file from the copy and confirm `git diff` shows only the real
   changes. A test that still passes has a check that proves nothing (High).

### 4. Write the report and stop

Write `.claude/skills/review-tests/reviews/<feature>-<YYYY-MM-DD>.md` (template in the checklist; add `-2`, `-3` for
more reviews the same day). Tell the user: the verdict, the findings by severity with one line each, and the report
path. Ask which findings to fix.

### 5. Fix the approved findings

Fix only what was approved, rerun the affected tests (and the "does it fail" check for changed assertions), run the
clean-up check, and mark each finding in the report as fixed / skipped / not needed. Update "Current status" in
`.claude/qa-project-context.md` (one line).

## Done when

- Every test in scope was read against its case and the checklist, and run.
- Every new or changed test failed at least once on a deliberately wrong expectation, and its file was restored.
- The report lists every finding with what, why, how and severity, and the verdict.
- Approved findings are fixed and rerun; the accounts are clean.

## References

- `references/review-checklist.md` - the checklist (case match, repo rules, smells, AI-written code), severity
  levels, examples, the report template.

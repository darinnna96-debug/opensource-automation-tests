---
name: report-bug
description: >-
  Turn failing tests of the last local Playwright run into bug reports in bug-reports.md: rule out a slow/down test
  environment and test problems, reproduce and minimise each real app failure, check it is not already reported,
  and add it (next BUG-xx, "Waiting for confirmation"). Second mode "answers": apply the dev team's comments in
  bug-reports.md to the tests (@known-bug, by design, fixed).
  Use when: "a test failed, report it", "report the failures", "process the dev answers".
  Not for fixing tests (write-ui-tests / review-tests).
argument-hint: (empty) = failures of the last run | answers = apply the dev team's comments
---

# Report bugs from failing tests

Mode: **$ARGUMENTS** (empty = report the failures of the last local run; `answers` = process the dev comments).

Only real application bugs go into `bug-reports.md`, each reproduced, minimal, with exact expected and actual
results.

## Rules (always)

- A failure is reported only after it is shown to be the app's fault: environment healthy, the test correct,
  reproduced. Outages, slow answers and test mistakes are never written to `bug-reports.md` (tell the user instead).
- The failing test is not changed: it keeps the correct expectation and keeps failing (`CLAUDE.md`). `@known-bug`
  is added only in the `answers` mode, after the dev team confirms.
- Facts only: exact texts, URLs and requests that were seen. Unknown cause -> say so; a guessed root cause is
  labelled "Possible cause".
- Never read `.env`, never put tokens, passwords or emails of the test users into the report. Do not commit.

## Mode 1: report the failures of the last run

### 1. Collect the failures

- `test-results/.last-run.json` (`status`, `failedTests`) and one folder per failed test in `test-results/`
  with `error-context.md` (test name, location, error, page snapshot), `test-failed-*.png`, video, trace.
- If there is no failed run, ask which test to run, or run the one the user names.
- Group failures with the same cause (same assertion and message in several browsers or tests) - one bug, not many.

### 2. Rule out the environment and the test

Follow `references/triage-and-format.md` "Is it a bug?":
1. Environment: `node scripts/wait-for-app.ts`; timeouts on login or page loads, 502/504 -> environment, not a bug.
2. Known: the test has `@known-bug`, or the failure matches an entry in `bug-reports.md` -> already reported
   (add new evidence there only if it adds something, e.g. another browser).
3. The test: is the expectation backed by the test case / exploration / spec / a dev answer? A wrong locator,
   missing wait, leftover data or a wrong expectation is a test problem -> tell the user (fix with
   `/review-tests` or `/write-ui-tests`).

### 3. Reproduce and minimise

1. Rerun the failing test alone (same browser), then `--repeat-each=3`: always / sometimes (n of m) / never.
2. Try the other browsers when it matters: one browser only -> say so.
3. Minimise one thing at a time and re-confirm: the shortest steps that still fail (a small script in the
   scratchpad helps).
4. Capture: the exact texts, URL, the request and answer if the UI shows a server error, screenshot path, how often.

### 4. Check it is new

Search `bug-reports.md` (titles, areas, the message/URL) and the open questions. Same cause -> update that entry. A
fixed bug failing again -> say "regression of BUG-xx" and reopen it instead of a new number.

### 5. Write it

Add it to `bug-reports.md` with the format in `references/triage-and-format.md`: next free BUG number, a row in the
table (status "Waiting for confirmation"), the section before "## Open questions". Then:
- update "Current status" in `.claude/qa-project-context.md` (one line);
- tell the user: each new or updated BUG (title, severity, how often), the failures that were not bugs and why.

## Mode 2: `answers` - apply the dev team's comments

1. Read `bug-reports.md` and find dev comments that are not processed yet (an answer without a "QA follow-up" line
   after it).
2. Show the plan per bug, then wait for the QA engineer's OK:

| Dev answer | What changes |
|---|---|
| Confirmed / "Real bug" | the failing test gets `{ tag: '@known-bug' }` (nothing else); table status "Confirmed, `@known-bug`" + dev priority |
| Not a bug / by design | the test's expectation changes to the confirmed behaviour (title and comment too); remove `@known-bug`; record it in `.claude/qa-project-context.md` "Confirmed by design"; status "Not a bug" |
| Fixed | rerun the test; passes -> remove `@known-bug`, status "Fixed (retested <date>)"; still fails -> tell the user |
| "To be checked" / question back | no code change; answer with what was seen if it helps |
| Answer to an open question | turn it into a rule/expected value; a confirmed problem becomes a BUG with its test |

3. After the OK: make the changes, run `npx tsc --noEmit`, `npx eslint . --ext .ts` and the touched tests
   (`@known-bug` tests must still fail for the bug; changed tests must pass), add a "**QA follow-up (<date>):**"
   line under each processed answer, update the table, the project status, and run the clean-up check.

## Done when

- Every failure of the run is classified: new bug, existing bug, environment, or test problem - and the user knows
  which is which.
- Every new bug is reproduced (with how often), minimal, deduplicated, and written in the repo's format.
- In `answers` mode, every processed answer has its test change, its follow-up line and its table status.

## References

- `references/triage-and-format.md` - "Is it a bug?" decision table, severity, the `bug-reports.md` entry and
  table format, an example.

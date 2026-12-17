---
name: test-report
description: >-
  Turn the last Playwright run into a dated test report for the team: results per browser, every failure explained
  (environment, test problem, known bug, possible new bug), flaky tests and their cause, test cases automated by
  priority, Blocked cases, open bugs, and the metrics with targets and the change since the last report.
  Use when: "make a test report", "report for the team", "test statistics / metrics", "how healthy is the suite",
  after a run, before a review meeting. Not for writing bug reports (report-bug) or fixing tests (review-tests).
argument-hint: (empty) = the last local run | ci <run-id> = a GitHub Actions run
---

# Test report

Run: **$ARGUMENTS** (empty = the last local run in `run-results/`; `ci <run-id>` = the results of that CI run).

The goal is a short report the team can read in two minutes and act on: what was run, how it went, why things
failed, and how the numbers compare with the targets and with the last report.

## Rules (always)

- Facts only, from the run's files and the repo's documents. Every failure gets a class with one line of evidence;
  a cause that is not shown is "unknown", never a guess.
- Do not change tests, test cases or `bug-reports.md`. A possible new bug goes to `/report-bug`, a test problem
  to `/review-tests`: the report says so.
- Never read `.env`; no logins, passwords or tokens in the report. Do not commit.
- No results to report on -> ask before running the suite (it takes a few minutes on the shared demo).

## Steps

### 1. Collect the run

- Local: the `.json` files in `run-results/` (written by every run, see `playwright.config.ts`), and for failures
  `test-results/<test>/error-context.md` and the screenshots.
- CI: `gh run download <run-id> -n playwright-report -D <scratchpad>/ci-<run-id>` (needs `gh` installed and logged
  in). Without `gh`: ask Darina to download the "playwright-report" artifact from the run's page, unzip it into a
  folder and give its path. Either way the folder holds `run-results/` (the JSON) and `playwright-report/` (the
  HTML report); there is no `test-results/` from CI.
- Note when the run started (`stats.startTime` in the JSON), where (local, Docker or CI with the workflow name and
  run link), which browsers, and what was run: the "Run:" line of `run-summary.mjs` gives the command, Windows or
  Linux (Docker or CI), and "partial run" when it named files or a filter. A partial run is reported as one, never
  as the state of the suite. Results older than a day: say so in the report.
- Check the test environment now: `node scripts/wait-for-app.ts` (it loads `.env` itself, without showing it).

### 2. Numbers

Run `node scripts/run-summary.mjs <json files>` (= `npm run report:summary` for the local run): results per browser,
failed and flaky tests with their first error line, the slowest tests, and the test cases automated. Use these
numbers as they are, so the report and the CI summary page always agree.

### 3. Explain each failure and flaky test

For each failed test, use the "Is it a bug?" table in `.claude/skills/report-bug/references/triage-and-format.md`
and the "Flakiness" section of `.claude/qa-project-context.md`:
- **Environment** - timeouts on page loads or login, DNS or connection errors, many unrelated tests failing at
  once, the demo UI in another language, `wait-for-app` failing.
- **Known bug** - the test has `@known-bug` or matches an entry in `bug-reports.md` (name the BUG-id).
- **Test problem** - locator not found, two elements, leftover data, an expectation without a source.
- **Possible new bug** - the app shows something other than the confirmed behaviour and none of the above fits.
  Do not reproduce here: next step `/report-bug`.

The first error line of the summary is often not enough to classify (the "Received" text comes later). Read the
full error: locally `test-results/<test>/error-context.md` and the screenshots; for a CI run the JSON
(`results[].errors[].message` of the test) and the screenshots in its HTML report
(`npx playwright show-report <folder>/playwright-report`).

Give one line of evidence each (the error line, the screenshot path, "same test passed in the other browsers").
For flaky tests (passed only on a retry) name the known cause from "Flakiness", or "unknown". A run without retries
(every local run) cannot show flaky tests: flaky rate `n/a`.

### 4. The other sources

- Test cases: the table from `run-summary.mjs`; list the Blocked cases with the question that blocks them
  (`Status: Blocked (Q-n)` in `.claude/skills/design-test-cases/test-cases/<feature>.md`).
- Bugs: the table in `bug-reports.md` (open by severity, confirmed, fixed) and its open questions.

### 5. Metrics and the change

Work out every metric in `references/metrics.md` (formula, target, status OK / Watch / Act). "Tests run" first:
when it is Act (nothing tested), the other run metrics are `n/a`. Fill "Last report" and "Change" from the
"Numbers" table of the earlier reports in `.claude/skills/test-report/reports/`, as `references/metrics.md` "Change
since the last report" says: run metrics from the newest report of the same kind of run, repo metrics from the
newest report; newest by date, then number (not by sorting the names as text).

### 6. Write the report and stop

Write `.claude/skills/test-report/reports/<YYYY-MM-DD>.md` with the template below (`-2`, `-3` for more reports the
same day). Update "Current status" in `.claude/qa-project-context.md` (one line). Tell Darina in a few lines: the
"In short" sentence, every metric with status Act and its action, the report path, and the next steps
(`/report-bug` for possible bugs, `/review-tests` for test problems).

## Report template

```markdown
# Test report <YYYY-MM-DD>

**In short:** <one or two sentences: how the suite stands, and what to act on - or "No metric needs action">

## Run
- Started: <date time> - Where: <local | Docker | CI: <workflow>, <run link>> - Browsers: <...>
- What: <`playwright test ...` from the "Run:" line> - <full suite | partial run: what it covered>
- Test environment now: <wait-for-app result> - Results: <json files>

## Numbers
| Metric | Value | Target | Status | Last report | Change |
|---|---|---|---|---|---|
| Tests run | | all ran | | | |
| Pass rate | | >= 95% | | | |
| Flaky rate | | < 2% (n/a without retries) | | | |
| Environment failures | | none | | | |
| P0 cases automated | | 100% | | | |
| P1 cases automated | | 100% | | | |
| All cases automated | | trend up | | | |
| Blocked cases | | trend down | | | |
| Open bugs (High / Medium / Low) | | 0 High | | | |
| Suite time | | < 15 min | | | |

## Results per browser
<the table from run-summary.mjs>

## Failures
| Test | Browser | Class | Evidence | Next step |
|---|---|---|---|---|
<or "None.">

## Flaky tests
| Test | Browser | Known cause |
|---|---|---|
<or "None.">

## Test cases
<the table from run-summary.mjs>
Blocked: <TC-id (Q-n), ...>

## Bugs and open questions
- Open bugs: <BUG-id title (severity), ... or none>
- Open questions for the dev team: <count, where they are>

Metrics left out on purpose (code coverage, defect escape rate, MTTR, DORA): see
`.claude/skills/test-report/references/metrics.md`.
```

## Done when

- Every failed and flaky test has a class and one line of evidence; possible bugs and test problems name their
  next step.
- Every metric has a value, a status, and the change since the last report (or `-` for the first).
- The report is written, the project status is updated, and Darina knows the Act items.

## References

- `references/metrics.md` - the metrics with formula, target, status limits and the action when red; how to
  compare with the last report; the metrics left out and why.

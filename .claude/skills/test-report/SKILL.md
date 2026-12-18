---
name: test-report
description: >-
  Turn the last Playwright run into a dated test report for the team: results per browser, every failure explained
  (environment, test problem, known bug, possible new bug), flaky tests and their cause, test cases automated by
  priority, Blocked cases, open bugs, and the metrics with targets and the change since the last report.
  Use when: "make a test report", "report for the team", "test statistics / metrics", "how healthy is the suite",
  after a run, before a review meeting. Not for writing bug reports (report-bug) or fixing tests (review-tests).
argument-hint: (empty) = the last local run | ci = the newest finished CI run | ci <run-id> = that CI run
---

# Test report

Run: **$ARGUMENTS** (empty = the last local run in `run-results/`; `ci` = the newest finished CI run; `ci <run-id>`
= that CI run).

The goal is a short report the team can read in two minutes and act on: what was run, how it went, why things
failed, and how the numbers compare with the targets and with the last report.

## Rules (always)

- Facts only, from the run's files and the repo's documents. Every failure gets a class with one line of evidence;
  a cause that is not shown is "unknown", never a guess.
- Do not change tests, test cases or `bug-reports.md`. A possible new bug goes to `/report-bug`, a test problem
  to `/review-tests`: the report says so.
- Never read `.env`; no logins, passwords or tokens in the report. Do not commit. Claude never signs in to `gh`.
- One report per run: a run that already has a report gets no second one unless the QA engineer asks for it.
- No results to report on -> ask before running the suite (it takes a few minutes on the shared demo).

## Steps

### 1. Collect the run

**Local:** the `.json` files in `run-results/` (written by every run, see `playwright.config.ts`), and for failures
`test-results/<test>/error-context.md` and the screenshots.

**CI:** the PR gate, Main gate and Nightly workflows upload their results (the artifact "playwright-report", with
`run-results/` inside). The known-bug run (Main gate's second job, or the Known bugs workflow) uploads
"known-bugs-report" (`run-results/known-bugs.json`); its summary on the run page lists the bugs still open.
- `gh` needs to be installed and signed in by the QA engineer. In the Claude desktop app run it in the Terminal panel
  (`run_in_terminal`), from the repo folder, not in Claude's own shell: `gh` keeps the login in the Windows
  credential store, which the sandboxed shell cannot see ("You are not logged into any GitHub hosts" although
  the QA engineer is). Run from the repo folder, `gh` finds the repository from the git remote. When `gh` is not found
  (a terminal opened before the install), use its full path, on Windows `& 'C:\Program Files\GitHub CLI\gh.exe'`.
- `ci` without an ID: `gh run list -L 20 --json databaseId,workflowName,status,conclusion,createdAt,url` and take
  the newest run of "PR gate", "Main gate" or "Nightly" with status `completed`, and say which run you took. When
  a report already covers it ("Already reported?" below), do not go back to older runs on your own (an older run is
  usually replaced by a newer one): tell the QA engineer and ask which run they want.
- Download: `gh run download <run-id> -n playwright-report -D <scratchpad>/ci-<run-id>`.
- Without `gh`: ask the QA engineer to download the "playwright-report" artifact from the run's page, unzip it into a
  folder and give its path.
- Either way the folder holds `run-results/` (the JSON) and `playwright-report/` (the HTML report); there is no
  `test-results/` from CI.

**Already reported?** Search the reports in `.claude/skills/test-report/reports/` for the run: a CI run by its run
link (`actions/runs/<run-id>`), a local run by its start time. Found: tell the QA engineer which report covers it and
ask before writing another.

**Note** when the run started (`stats.startTime` in the JSON), where (local, Docker or CI with the workflow name and
run link), which browsers, and what was run: the "Run:" line of `run-summary.mjs` gives the command, Windows,
Linux (CI) or Linux (Docker), the commit of a CI run, and "partial run" when it named files or a filter. A partial
run is reported as one, never as the state of the suite. Results older than a day: say so in the report.
- The commit of a local run: `git rev-parse --short HEAD`, plus "with uncommitted changes" when `git status
  --porcelain tests src` lists anything.
- Check the test environment now: `node scripts/wait-for-app.ts` (it loads `.env` itself, without showing it).

### 2. Numbers

Run `node scripts/run-summary.mjs <json files>` (= `npm run report:summary` for the local run): the run's result,
results per browser, failed and flaky tests with their first error line, the slowest tests, the test cases
automated, and where the full report is (for downloaded CI results the run's page and the
`npx playwright show-report` command). Use these numbers as they are, so the report and the CI summary page always
agree.

**Run result** is what GitHub (or the terminal) showed for the run: failed when a test or the login setup failed,
when there was an error outside the tests, or when a flaky test failed a run that counts flaky tests as failures
(Nightly: `--fail-on-flaky-tests`). A failed run is never "No metric needs action".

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
  (`Status: Blocked (Q-n)` in `.claude/skills/design-test-cases/test-cases/<feature>.md`). The table is read from
  the working folder now, not from the run's commit: say so when the run's commit is not `HEAD`, or when
  `git status --porcelain .claude/skills/design-test-cases/test-cases` lists changes.
- Bugs: the table in `bug-reports.md` (open by severity, confirmed, fixed) and its open questions.

### 5. Metrics and the change

Work out every metric in `references/metrics.md` (formula, target, status OK / Watch / Act). "Tests run" first:
when it is Act (nothing tested), the other run metrics are `n/a`. Fill "Last report" and "Change" from the
"Metrics" table of the earlier reports in `.claude/skills/test-report/reports/`, as `references/metrics.md` "Change
since the last report" says: run metrics from the newest report of the same kind of run, repo metrics from the
newest report; newest by date, then number (not by sorting the names as text). The trend metrics (all cases
automated, Blocked cases) get their status from the report a week older, not from the last one: see "Trends" there.

### 6. Write the report and stop

Write `.claude/skills/test-report/reports/<YYYY-MM-DD>.md` with the template below (`-2`, `-3` for more reports the
same day). In "Current status" of `.claude/qa-project-context.md`, replace the part about the newest test report
with this one (path and one line of numbers), and add a line to the status log. Tell the QA engineer in a few lines: the
"In short" sentence, every metric with status Act and its action, the report path, and the next steps
(`/report-bug` for possible bugs, `/review-tests` for test problems).

## Report template

Three parts, always in this order and always all sections (write "None." for an empty one), so every report reads
the same: **1. The run** - only the data the run produced, no opinions; **2. Analysis** - what the data means:
each failure explained, the metrics against their targets, what to do; **3. Test cases and bugs** - the repo's
state.

```markdown
# Test report <YYYY-MM-DD> - <Local run | CI: <workflow> #<number>>

**In short:** <the run result first ("The run passed" / "The run failed because ..."), then how the suite stands
and what to act on - or "No metric needs action">

## 1. The run

| | |
|---|---|
| Result | <the "Run result" line: passed | failed - reason> |
| Started | <date time UTC> <- results older than a day: say so> |
| Where | <local (Windows) | Docker | CI: <workflow> #<number>, <run link>> |
| Commit | <hash (branch)><, with uncommitted changes> |
| What ran | <`playwright test ...` from the "Run:" line> - <full suite | partial run: what it covered> |
| Browsers | <...> |
| Retries | <n> <- flaky tests count as failures (--fail-on-flaky-tests) | 0: flaky tests show as failed> |
| Tests | <run> run, <passed> passed, <failed> failed, <flaky> flaky, <skipped> skipped (login setup <passed | failed>, not counted) |
| Run time | <from "Run time"> |
| Test environment now | <wait-for-app result> |
| Full report | <run link (artifact "playwright-report") | `npm run report`> |

### Results per browser
<the table from run-summary.mjs>

### Failed tests
| Test | Browser | File | First error line |
|---|---|---|---|
<from run-summary.mjs, or "None.">

### Flaky tests (passed only on a retry)
| Test | Browser | File |
|---|---|---|
<from run-summary.mjs, or "None." - or "n/a: no retries in this run">

### Slowest tests
<the table from run-summary.mjs>

## 2. Analysis

### Failures and flaky tests explained
| Test | Browser | Class | Evidence | Next step |
|---|---|---|---|---|
<one row per failed or flaky test, or "None.">

### Metrics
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

Compared with: <run metrics: report <file> (same kind of run) | first report of this kind of run>; <repo metrics:
report <file>>; trends: <report <file> a week older | first week>.

### What the data shows
<2 to 5 bullets, each a fact from the data above and what follows from it: e.g. the slowest tests and which browser
is slowest, a test that failed in one browser only, a metric close to its limit, what the numbers depend on next.
No guesses: a cause that is not shown is "unknown".>

### Actions
| # | Action | Why (metric or test) | Who |
|---|---|---|---|
<one row per Act item and per failure's next step (the QA engineer, the dev team, `/report-bug`, `/review-tests`),
or "None.">

## 3. Test cases and bugs

### Test cases
As in the working folder on <date> (commit <HEAD>)<, not the run's commit | , with uncommitted changes>:
<the table from run-summary.mjs>

Blocked: <TC-id (Q-n), ...>

### Bugs and open questions
- Open bugs: <BUG-id title (severity), ... or none>
- Open questions for the dev team: <count, where they are>

Metrics left out on purpose (code coverage, defect escape rate, MTTR, DORA): see
`.claude/skills/test-report/references/metrics.md`.
```

## Done when

- The run has no earlier report (or the QA engineer asked for a second one).
- The report says the run's result; a failed run is never "No metric needs action".
- Every failed and flaky test has a class and one line of evidence; possible bugs and test problems name their
  next step.
- Every metric has a value, a status (`-` where `references/metrics.md` allows it), and the change since the last
  report (or `-` for the first).
- Part 1 holds only what the run produced; every conclusion is in part 2, and every Act item is in "Actions".
- The report is written, "Current status" names it, and the QA engineer knows the Act items.

## References

- `references/metrics.md` - the metrics with formula, target, status limits and the action when red; how to
  compare with the last report; trends over time; the metrics left out and why.

# Metrics for the test report

Adapted from the `qa-metrics` skill (formulas and targets) to this repo: a UI suite against a shared test
environment, test cases in markdown, bugs in `bug-reports.md`. Every metric has a formula, a target, a status and
the action when it is red. A metric without an action does not go into the report.

## Status

- **OK** - on target.
- **Watch** - between the two limits, or (run metrics) moving the wrong way for the second report in a row of the
  same kind of run. The trend metrics have their own rule: see "Trends".
- **Act** - past the red limit; the report names the action.

## The metrics

| Metric | Formula | OK | Watch | Act | When it is red |
|---|---|---|---|---|---|
| Tests run | tests run (not skipped) / tests in the run, setup not counted | all ran | some not run (e.g. the run stopped at `maxFailures`) | 0 ran, or the login setup failed | The run tested nothing: say why (setup error, environment), mark the other run metrics `n/a`, check `node scripts/wait-for-app.ts` and ask the QA engineer whether to rerun |
| Pass rate | tests passed (incl. flaky) / tests run, setup not counted | >= 95% | 90-95% | < 90% | Classify every failure (environment, test, known bug, possible bug); possible bugs go to `/report-bug`, test problems to `/review-tests` |
| Flaky rate | tests that passed only on a retry / tests run; `n/a` for a run without retries (every local run: `retries` is 0 outside CI, so a flaky test shows as failed) | < 2% | 2-5% | > 5%, or any flaky test in a run that counts flaky tests as failures (Nightly: `--fail-on-flaky-tests`, "Run result: failed") | Name the top 3 flaky tests and their class (see "Flakiness" in `.claude/qa-project-context.md`); a flaky test with no known cause is a test problem to fix, never a retry to add |
| Environment failures | failures classed "environment" / failures | none | some | more than half of the failures | Say the run does not show the app's quality; check `node scripts/wait-for-app.ts` and ask the QA engineer whether to rerun before drawing conclusions |
| P0 cases automated | P0 cases `covered` / P0 cases not Blocked (the "By priority" numbers of `run-summary.mjs`, e.g. `P0 3/3 (+2 Blocked)`) | 100% | - | < 100% | List the missing Ready P0 cases: next `/write-ui-tests` |
| P1 cases automated | same for P1 | 100% | 80-99% | < 80% | Same, for P1 |
| All cases automated | `covered` / all cases (not Withdrawn) | every Ready UI case is automated, or more cases covered than a week ago | Ready UI cases waiting and no more covered than a week ago | fewer cases covered than in the last report | A test was removed or a case lost its test: say which; Ready cases waiting: next `/write-ui-tests` |
| Blocked cases | cases with Status Blocked | 0, or fewer than a week ago | as many as a week ago | more than a week ago | List the questions that block them (Q-ids) for the dev team |
| Open bugs | rows in `bug-reports.md` not "Fixed" / "Not a bug", by severity | 0 High | any Medium | any High | Name the High bugs and their test |
| Suite time | run time of the whole run (`report:summary` "Run time") | < 15 min | 15-20 min | > 20 min, or +20% since the last report | Name the slowest 5 tests and whether they wait on the environment |

Pass rate, flaky rate, environment failures and suite time with fewer than 10 tests run get the number only, no
status. "Tests run" always gets a status.

## Change since the last report

Every metric row shows the value of an earlier report (its "Metrics" table; "Numbers" in the first report,
`2026-12-17.md`) and the change: `+3`, `-1.2 pp`, `=`.
Which earlier report depends on the metric:

- **Run metrics** (tests run, pass rate, flaky rate, environment failures, suite time): the newest earlier report
  of the **same kind of run** - same browsers and the same scope (full suite, or the same partial command), local
  with local, CI with the same workflow. None yet: `-`, and say "first report of this kind of run".
- **Repo metrics** (cases automated, Blocked cases, open bugs): the newest earlier report of any kind - they do not
  depend on the run.

"Newest" goes by the date in the file name, then by its number: `2026-12-17.md` is the first report of that day,
then `2026-12-17-2.md`, `-3`, ... `-10` (do not sort the names as text: `-10` and `-2` would come before the
plain date).

## Trends

"All cases automated" and "Blocked cases" change only with new test cases, new tests or the dev team's answers,
which take days, not hours. Their status therefore compares with **a week ago**: the newest earlier report at least
7 days older than this one, not the last report (several reports a day would otherwise always look "flat").
- No report that old yet: "All cases automated" is OK when every Ready UI case is automated, otherwise `-`;
  "Blocked cases" is `-` (OK when it is 0). Write "first week" in the Status cell.
- The "Last report" and "Change" columns still show the last report, as below.

## Left out on purpose

| Metric (from qa-metrics) | Why not here |
|---|---|
| Code coverage (line / branch) | Needs the app's source code; we test a running app from outside |
| Defect escape rate | Needs bugs found in production; we have no production bug tracker |
| MTTR (time to fix a bug) | The dev team's process, not visible from this repo; add it when `bug-reports.md` records dates of fixes |
| DORA (lead time, deploy frequency, change failure rate) | We do not release the app |
| Automation ROI | Needs manual test times nobody records |
| Mutation score | `/review-tests` already proves each new check can fail |

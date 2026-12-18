# UI Automation Tests

Playwright + TypeScript UI (E2E) test suite, with a Claude Code QA workflow (explore -> design test cases ->
write tests -> review -> report bugs -> test report).

App under test: the OrangeHRM 5.9.1 public demo, `https://opensource-demo.orangehrmlive.com` (a shared demo, not a
production system). Details, accounts and known behaviour: `.claude/qa-project-context.md`.

## Stack

- [Playwright Test](https://playwright.dev) 1.63 (Chromium, Firefox, WebKit), TypeScript, ESLint, Prettier
- Node.js 22.18 or newer (the `.ts` scripts run without a build step); CI and Docker use Node 24
- Page Object Model, fixtures for setup and clean-up
- GitHub Actions (risk-based PR gate, main gate, nightly, known bugs) and Docker (same image as CI)

## Structure

```
.claude/                 Claude Code: skills, QA documents, project context, memory copy
  skills/                explore-feature, design-test-cases, write-ui-tests, review-tests, report-bug, test-report
  qa-project-context.md  where the work stands and next steps (status and log), accounts, clean-up check,
                         flakiness, locator rules, "confirmed by design"
.github/workflows/       pr-gate, main, nightly, known-bugs
docs/GETTING-STARTED.md  a short guide for a new team member
scripts/                 wait-for-app (health check), select-tests (PR risk), run-summary, known-bugs summary,
                         check-test-data (no test data left), image check
src/
  config/                env.ts (reads .env), timeouts.ts (named waits)
  ui/pages/              page objects (BasePage, ListPage, LoginPage ...); components/ for dialogs and parts
  ui/fixtures/           ui-fixtures.ts: `import { test, expect } from '@ui/fixtures/ui-fixtures'`
  ui/helpers/            expected texts, app paths, test data (uniqueName with the QA- prefix), API clean-up of QA-
                         data (pim-api, admin-api), sessions (LOGGED_OUT, AUTH_FILE), login network waits
  utils/                 account-lock.ts (one test at a time changes shared account state)
tests/e2e/               auth.setup.ts (logs in once) and one folder per area: <area>/<area>-<flow>.spec.ts
bug-reports.md           every bug and open question for the dev team
playwright.config.ts     projects: setup (logs in once), e2e-chromium, e2e-firefox, e2e-webkit
Dockerfile               the CI image for local runs (see "Running tests in Docker")
docker-compose.yml       runs it with this folder mounted and .env
.mcp.json                the Playwright MCP server /explore-feature uses (logged in with the saved session)
```

## Setup

```bash
npm install
npx playwright install --with-deps
cp .env.example .env      # then fill in FE_BASE_URL, LOGIN_PATH and the test account
npx playwright test --project=setup   # logs in once, saves playwright/.auth/user.json
```

Never commit `.env`. The saved session in `playwright/.auth/` is ignored too.

## QA workflow with Claude Code

| Step | Command | Output |
|---|---|---|
| 1. Explore a feature in the test app | `/explore-feature <feature>` | `.claude/skills/explore-feature/explorations/<feature>.md` |
| 2. Design test cases (reviewed and approved before tests) | `/design-test-cases <feature>` | `.claude/skills/design-test-cases/test-cases/<feature>.md` |
| 3. Write the approved UI cases | `/write-ui-tests <feature> <TC ids>` | `tests/e2e/<area>/...spec.ts` |
| 4. Review them (proves each check can fail) | `/review-tests <feature> <TC ids>` | `.claude/skills/review-tests/reviews/<feature>-<date>.md` |
| 5. Report real app failures | `/report-bug` (`/report-bug answers` for dev replies) | `bug-reports.md` |
| 6. Report the run to the team (metrics, trend) | `/test-report` (`/test-report ci` for the newest CI run, `/test-report ci <run-id>` for a given one) | `.claude/skills/test-report/reports/<date>.md` |

Put the product specification (if there is one) in `.claude/skills/explore-feature/references/`.

## Running tests

```bash
npm test                      # setup + all three browsers
npm run test:e2e:chromium     # Chromium only
npm run test:headed           # Chromium, visible browser
npm run test:ui               # Playwright UI mode
npm run test:critical         # @critical only (Chromium)
npm run test:known-bugs       # @known-bug only (they fail until the bug is fixed)
npm run report                # open the last HTML report
npm run report:summary        # short summary of the last run (per browser, failed, flaky, test cases)
node scripts/wait-for-app.ts  # is the test app up? (before calling a failure a bug)
npm run check:data            # no user or employee left by the tests (their QA- names)
npm run typecheck && npm run lint && npm run format:check
npm run format                # fix the formatting
```

## Running tests in Docker

The same image as CI (`mcr.microsoft.com/playwright:v1.63.0-noble`):

```bash
npm run docker:build
npm run docker:test -- --project=e2e-chromium
npm run docker:ui             # UI mode at http://localhost:8080
```

Keep the image version equal to `@playwright/test` (`npm run check:playwright-image` checks it).

## Risk-based quality gates (CI)

| Workflow | When | What runs |
|---|---|---|
| PR gate | pull request to main | static checks (types, lint, format, image version); then by risk (`scripts/select-tests.mjs`): docs only = nothing, test/page change = `@critical` + affected tests, config/fixtures/dependencies = whole suite (Chromium) |
| Main gate | push to main | typecheck and lint; whole suite, Chromium, without `@known-bug`; then a second job with only `@known-bug` (not blocking; lists the ones that pass now) |
| Nightly | by hand (schedule off) | all browsers, flaky counts as failure, then `npm run check:data` |
| Known bugs | by hand | only `@known-bug` (the same as the Main gate's second job) |

PR gate, Main gate and Nightly write a test summary on the run's page in the Actions tab
(`scripts/run-summary.mjs`): results per browser, failed and flaky tests, the slowest tests, how many test
cases are automated, and a link to the HTML report. Each run uploads its report for 7 days (artifact
`playwright-report`; `known-bugs-report` for the known-bug runs).

GitHub settings: repository variables `FE_BASE_URL`, `LOGIN_PATH`; secrets `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`.

## Tags

- Every top-level `test.describe`: `@critical`, `@standard` or `@slow`.
- `@known-bug`: the test checks the correct behaviour of a bug the dev team confirmed; it fails until the fix.
  Remove the tag when it passes.

# UI automation tests - instructions for Claude

Playwright + TypeScript UI (E2E) suite (`tests/e2e/`). No API test suite in this repo.
The app under test, its URLs and accounts: `.claude/qa-project-context.md` "Project". Test environment only
(dev / staging), never production. See `README.md` for structure and commands.

## Start of a session
Read "Current status" at the top of `.claude/qa-project-context.md` first: where the work stands, the next step, what
waits for the dev team, and how to set up a new computer. Then read `.claude/memory/MEMORY.md` and the notes it
links: the QA engineer's rules and preferences (the copy in Git, so they also apply on a computer whose own Claude
memory is empty). Everything in `.claude/` is in Git (only `.claude/settings.local.json` is personal and ignored).

## Before writing or changing tests
Read these first:
- `.claude/qa-project-context.md` - project facts, test accounts, known bugs, shared state, clean-up check
- `.claude/skills/write-ui-tests/` (SKILL.md + references/ui-patterns.md)

Workflow for a feature (skills in `.claude/skills/`):
1. `/explore-feature <feature>` - explores it in the test app, writes `explore-feature/explorations/<feature>.md`.
2. `/design-test-cases <feature>` - turns it into test cases, `design-test-cases/test-cases/<feature>.md`;
   the QA engineer reviews and approves them before any test is written.
3. `/write-ui-tests <feature> <TC ids>` - writes the approved cases as Playwright tests and marks them as automated
   in the test-case document.
4. `/review-tests [feature] [TC ids | files]` - reviews the new tests (default: uncommitted changes), proves each
   check can fail, writes `review-tests/reviews/<feature>-<date>.md`; fixes only the findings the QA engineer approves.
5. `/report-bug` - turns real app failures of the last run into `bug-reports.md` entries (after ruling out
   environment outages and test problems); `/report-bug answers` applies the dev team's comments (`@known-bug`,
   by design, fixed).
6. `/test-report [ci [<run-id>]]` - turns the last run (or the newest / a given CI run) into a dated report for the
   team: 1. the run's data (result, tests per browser, failed, flaky, slowest), 2. analysis (each failure explained,
   metrics with targets and the change since the last report, actions), 3. test cases and bugs;
   `test-report/reports/<date>.md`.

## Rules for tests
- Never guess app behaviour, texts or error messages: confirm them in the real test app first (exploration).
- Never change an assertion just to make a test pass. A failing test means a possible bug:
  report it, keep the correct expectation, no `test.fail()`, no "BUG:" prefix in titles.
  A test's expectation changes to the current behaviour only when the dev team confirms it is by design
  (record that in `.claude/qa-project-context.md`).
- A test that fails because of a confirmed, unfixed bug gets the `{ tag: '@known-bug' }` tag and nothing else
  changes (same title, same assertions). CI runs those separately and non-blocking; remove the tag when the bug
  is fixed.
- Every top-level `test.describe` has a risk tag: `@critical` (login and session, payments, data ownership - one
  user never sees another's data), `@standard` (everything else) or `@slow` (long or rate-limited flows).
  New tests must get one.
- UI tests assert what the user sees (text, values, messages, URL, and after a reload that the change stayed).
  Check a request or the server only when the UI cannot show it (e.g. a request that must not be sent) and say why
  in a short comment. Setup and clean-up through the app's API (`page.request`) are fine.
- Locators never use visible text (the UI language can change): `data-testid` if the app has it, then attributes
  (`name`, `type`, `href`, `role`, `aria-*`), component-library classes, structure, XPath on test data; position
  only with a comment. No `getByText`, `getByRole({ name })`, `getByLabel`, `hasText` for locating.
- No test data left in the test app: name everything a test creates `QA-...`, delete it, restore any profile field
  you change, and check the test accounts are clean afterwards.
- Shared mutable account state (profile, settings) goes through `src/utils/account-lock.ts`.
- Test titles say what the user can do or sees, in plain words: "User logs in successfully with valid credentials",
  "User cannot save an item with an empty name", "Logged-out user ...", "Admin ..." (name the role when only it
  can do the action). Present tense, no "should", no HTTP verbs or status codes unless they are the point; test
  IDs (TC-XXX-NNN) go in the comment.
- Never use `waitForTimeout`, never add retries (`toPass`) to make a flaky test pass. Keep tests parallel; use
  serial mode only when shared state forces it.
- Comments: short, one or two lines, say what is checked and why; no long explanations.
  File header: one sentence on one line: what the file tests, a data or safety note only when it matters, and the
  case ids, e.g. `// Add Employee field checks; nothing is saved (TC-PIM-008 to 012, 014 to 019).` (the basis is in
  the test-case document). Over each test:
  `// TC-XXX-NNN: <purpose, only if not obvious>. Known bug: BUG-xx.` (the bug part only on `@known-bug` tests).
  Inside a test only "why" comments (waits, mocks, locks, request checks); no history or dates.

## Working style
- Never create branches, commit or push: only the QA engineer does that. When work is done, list the changed files and
  suggest a commit message. Do not delete files or modify `.env` unless asked; never read `.env` (or `.env.*`).
- Never type a password or sign in through a form yourself; use the saved session `playwright/.auth/user.json`.
- `.env`, `.env.local` and `NOTES.md` must stay in `.gitignore`.
- Before a big change (restructure, rewrite, many files), show the plan and wait for approval.
- Before an experiment that creates or changes data in the app, say what and why, and ask first.
- After changes run: `npx tsc --noEmit`, `npx eslint . --ext .ts`, `npm run format:check`, then the affected
  tests and `npm run check:data`.
- Report failing tests as real bugs only after confirming the test environment itself is healthy
  (`node scripts/wait-for-app.ts`; a slow or overloaded environment is not a bug).

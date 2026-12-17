# QA Project Context

## Current status (short; update after every finished task, details go to the status log below)

- Project created from the structure of Darina's earlier Playwright suite (UI only, no API tests). The app under test is not set yet:
  fill in "Project" and "Test accounts" below, `.env`, and the GitHub variables/secrets (README "CI").
- No features explored, no test cases, no tests yet. Next step: see `.claude/HANDOFF.md`.

## Status log (newest first)

- 2026-12-17: project created (skills explore-feature, design-test-cases, write-ui-tests, review-tests,
  report-bug; CI and Docker for UI tests). Not committed.

## Project

| | |
|---|---|
| App | <name, what it does in one line> |
| Test environment (FE) | <https://...> (dev / staging only, never production) |
| Login page | `<LOGIN_PATH>` |
| Product specification | `.claude/skills/explore-feature/references/<file>` (or: none) |
| UI library | <e.g. MUI, Bootstrap, custom>; `data-testid`: <yes / no> |
| Dev team contact | <name / channel for bug reports and questions> |

## Test accounts and shared state

| Account | Env vars | Role / plan | Used for |
|---|---|---|---|
| Main test user | `TEST_USER_EMAIL`, `TEST_USER_PASSWORD` | <role> | saved session `playwright/.auth/user.json` |

- Shared state that tests change (profile, settings ...) and the lock name each one uses (`src/utils/account-lock.ts`):
  <none yet>.

## Test data and clean-up check

- Every item a test creates is named `QA-...` (`uniqueName()` in `src/ui/helpers/test-data.ts`) and deleted after
  the test (fixture or `finally`).
- Clean-up check (how to confirm the accounts are clean after a run): <none yet - check by hand in the app; add a
  script `npm run check:data` when the app allows it, and enable its step in `.github/workflows/nightly.yml`>.

## CI and tags

- Risk tags on every top-level describe: `@critical`, `@standard`, `@slow`. `@known-bug` only for dev-confirmed bugs.
- Workflows: PR gate, Main gate, Nightly (by hand), Known bugs (not blocking). See README.

## Flakiness

<what is slow or flaky in the test environment, and the named wait used for it>

## UI locator rules

- No visible-text locators. Preference: `data-testid` -> `name`/`type`/`href`/`role`/`aria-*` -> component-library
  classes -> structure -> XPath on test data -> position (with a comment).
- <app-specific notes: stable classes, dialogs, toasts, ids that change on every render>

## Bugs (tests assert the correct behaviour and fail until fixed)

See `bug-reports.md`.

## Open questions for the dev team (not tested)

See `bug-reports.md` "Open questions".

## Confirmed by design (do not report)

<behaviour the dev team confirmed as intended, with the date and the test it changed>

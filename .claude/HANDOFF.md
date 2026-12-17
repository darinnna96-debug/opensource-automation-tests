# Where we left off (2026-12-17)

A new UI-only project with the same structure and QA skills as Darina's earlier Playwright suite. App under test:
OrangeHRM public demo (`.claude/qa-project-context.md` "Project"). Login page locators set; nothing explored yet.

## The workflow (skills in `.claude/skills/`)

1. `/explore-feature <feature>` -> `explore-feature/explorations/<feature>.md`
2. `/design-test-cases <feature>` -> `design-test-cases/test-cases/<feature>.md` (Darina approves)
3. `/write-ui-tests <feature> <TC ids>` -> `tests/e2e/<area>/`
4. `/review-tests <feature> <TC ids>` -> `review-tests/reviews/<feature>-<date>.md`
5. `/report-bug` -> `bug-reports.md`

## Next steps

1. Done: app chosen (OrangeHRM demo), "Project" and "Test accounts" filled in, `LoginPage` locators set.
2. Darina: `cp .env.example .env` and fill in the demo username/password shown on the login page (Claude never
   reads `.env`).
3. `npm install`, `npx playwright install --with-deps`.
4. `/explore-feature login` -> replace the starter "logged in" signal in `tests/e2e/auth.setup.ts` (the URL after
   login or an element only a logged-in user sees).
5. Darina: `npx playwright test --project=setup` (saves the session that Claude and the tests use).
6. First feature: `/explore-feature <feature>`.
7. Add the area codes of the app (its main-menu modules, seen after login) to `.claude/skills/design-test-cases/references/test-case-template.md`.
8. GitHub: repository variables `FE_BASE_URL` = `https://opensource-demo.orangehrmlive.com`, `LOGIN_PATH` =
   `/web/index.php/auth/login`; secrets `TEST_USER_EMAIL` (the username), `TEST_USER_PASSWORD`.

## Waiting for the dev team

Nothing yet.

## Moving to another computer

Everything is in Git except `.env` (copy it by hand, never commit it) and the saved session (run the setup again).
Claude's memory: copy `.claude/memory/*.md` (without README.md) to
`C:\Users\<you>\.claude\projects\D--opensource-automation-tests\memory\` (see `.claude/memory/README.md`).

## Rules that always apply

See `CLAUDE.md`: no commits or pushes by Claude, never read `.env`, no visible-text locators, assert in the UI, no
test data left, a failing test may be a bug.

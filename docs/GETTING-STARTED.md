# Getting started

A short guide for someone new to this repo.

## 1. Run something

```bash
npm install
npx playwright install --with-deps
cp .env.example .env                 # fill in FE_BASE_URL, LOGIN_PATH, TEST_USER_EMAIL, TEST_USER_PASSWORD
npx playwright test --project=setup  # logs in once
npm run test:e2e:chromium
npm run report
```

## 2. Where things are

| What | Where |
|---|---|
| Tests | `tests/e2e/<area>/<area>-<flow>.spec.ts` |
| Page objects (locators and actions) | `src/ui/pages/`, dialogs in `src/ui/pages/components/` |
| Fixtures (setup before a test, clean-up after it) | `src/ui/fixtures/ui-fixtures.ts` |
| Helpers (expected texts, test data, network waits) | `src/ui/helpers/` |
| Shared rules (account lock) | `src/utils/` |
| Named waits | `src/config/timeouts.ts` |

## 3. How a UI test reads

```typescript
// Renaming an item; the test's own QA- item is deleted afterwards (TC-XXX-001).
import { test, expect } from '@ui/fixtures/ui-fixtures';

test.describe('<Area>', { tag: '@standard' }, () => {
  // TC-XXX-001
  test('User sees the saved name after a reload', async ({ page, itemPage }) => {
    await itemPage.open();
    await itemPage.rename('QA-new name');
    await expect(itemPage.title).toHaveText('QA-new name');

    await page.reload();
    await expect(itemPage.title).toHaveText('QA-new name');
  });
});
```

The file starts with a one-line header: what it tests, a data note, the case ids. The test says what the user
does and checks exactly what the user sees. The locators live in the page object.

## 4. Rules (the short version)

- Titles in user language: "User can ...", "User cannot ...", "User sees ...".
- Locators without visible text; assertions with exact texts (`toHaveText`, `toHaveURL`, `toHaveAttribute`).
- No `waitForTimeout`, no retries to hide flakiness.
- Everything a test creates is named `QA-...` and deleted after the test.
- A failing test may be a bug: never change the expectation to make it pass.
- Full rules: `CLAUDE.md`.

## 5. Adding a test in 5 steps

1. Explore the feature (`/explore-feature <feature>`) or read its exploration document.
2. Find or write the test case in `.claude/skills/design-test-cases/test-cases/<feature>.md`.
3. Add the locators to the page object.
4. Write the test in `tests/e2e/<area>/`, with the TC id in a comment and a risk tag on the describe.
5. Run `npx tsc --noEmit`, `npx eslint . --ext .ts`, `npm run format:check` and the test on all three browsers,
   then `npm run check:data` (no `QA-` data left).

## 6. Words used here

| Word | Meaning |
|---|---|
| Page object | A class with a page's locators and actions; no assertions |
| Fixture | Something a test asks for (`async ({ loginPage }) =>`): prepared before, cleaned up after |
| Storage state | The saved logged-in session (`playwright/.auth/user.json`) |
| `@known-bug` | A test that checks the correct behaviour of a confirmed bug and fails until it is fixed |

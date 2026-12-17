# UI patterns in this repo

When this file and the code disagree, follow the code and fix this file. Add the app's own patterns (stable
classes, dialogs, toasts, slow pages) here as they are found.

## Layout

| What | Where |
|---|---|
| UI specs | `tests/e2e/<area>/<area>-<flow>.spec.ts` (e.g. `tests/e2e/login/login-submit.spec.ts`) |
| Page objects | `src/ui/pages/<page>.ts` extending `BasePage` (`messageUnder(input)`, `tabTo()`); list pages (filter + table) extend `ListPage` (`searchButton`, `recordCount`, `rows`, `waitForRows()`, `deleteButton(row)` by its trash icon, protected `filterFields`, `cell(row, column)`, `rowWith(column, text)`); dialogs and parts in `src/ui/pages/components/` |
| Fixtures | `src/ui/fixtures/ui-fixtures.ts` (`import { test, expect } from '@ui/fixtures/ui-fixtures'`) |
| Helpers | `src/ui/helpers/`: `test-data.ts` (`uniqueName()`, `QA_PREFIX`, `UNKNOWN_USER`, `xpathString()`); `app-paths.ts` (`APP_PATHS`, `urlEndingWith()` for `toHaveURL`); `session.ts` (`LOGGED_OUT`); `login-network.ts` (`watchLoginRequest()`); `app-texts.ts` (`APP_TEXTS`: texts of the shared list, delete dialog and toasts); add `<area>-texts.ts` (expected texts), `<area>-network.ts` (waits, request checks, mocks) per area |
| Timeouts | `src/config/timeouts.ts` (`TIMEOUT.page`, `.response`, `.toast`, `.noRequest`, `.test`, `.slowTest`, `.lock`) |
| Locks | `src/utils/account-lock.ts` |
| Projects | `setup` (logs in once, `playwright/.auth/user.json`), `e2e-chromium`, `e2e-firefox`, `e2e-webkit` |

Logged-out tests: `test.use({ storageState: LOGGED_OUT })` (`@ui/helpers/session`).
Start-up dialogs that can appear on any page (cookie banner, "what's new"): answer them once for every page with
`page.addLocatorHandler` in a component (e.g. `src/ui/pages/components/app-notice-dialogs.ts`), wired in the fixtures.

## Page objects and locators

```typescript
// In the constructor, one line of comment per non-obvious locator:
// The dialog's main action (the only contained button in its actions row).
this.saveButton = page.locator('[role="dialog"] .dialog-actions button.primary');

// Found by test data (a name), quoted safely:
listedItem(name: string): Locator {
  return this.itemsList.locator(`xpath=.//li[normalize-space(.)=${xpathString(name)}]`);
}
```

- Order of preference: `data-testid` -> `name`/`type`/`href`/`role`/`aria-*` attributes -> component-library
  classes (for MUI e.g. `.MuiDialogActions-root .MuiButton-contained` = the dialog's main action,
  `.MuiFormHelperText-root` = field error) -> structure -> XPath on test data -> position (comment why, e.g.
  "More actions" items: Edit 1, Rename 2, Delete 3).
- Never `getByText`, `getByRole({ name })`, `getByLabel`, `hasText` for locating (assertions may use texts).
- Generated ids (e.g. `:r21:`) change on every render: never use them.
- One page object per page; dialogs as components. No `expect` inside page objects.
- OrangeHRM field messages ("Required" ...): `BasePage.messageUnder(<input locator>)` (the message of the field's
  nearest input group); "no message" = `toHaveCount(0)` on it.
- A panel that stays open can duplicate names: scope locators to the part of the page they belong to.

## Fixtures and data

| Fixture | Gives |
|---|---|
| `loginPage` | the login page object |
| `resetPasswordPage` | the Reset Password page object (`open()` waits for its form) |
| `appHeader` | the top bar after login (`topBar`, `pageTitle`, `userMenu`, `logoutItem`, `logout()`); `toHaveCount(0)` on `topBar` = logged out. `logout()` only after the test's own login in a `LOGGED_OUT` context (`login/login-session.spec.ts`), never with the saved session |

| `appToast` | the success, info and error toasts (`successTitle`, `successMessage`, `infoTitle`, `infoMessage`, `errorTitle`, `errorMessage`); check right after the action, they close by themselves |
| `confirmDialog` | the "Are you Sure?" dialog (`title`, `text`, `cancelButton`, `confirmButton`) |
| `addEmployeePage`, `employeeListPage`, `employeeProfilePage` | PIM pages (`addEmployee({ firstName, lastName, employeeId })`, `showLoginDetails()`, `searchByName()`, `searchByEmployeeId()`, `typeNameForHints()` + `nameHints`, `resetButton`, `pageButtons`, `employeeRow(firstName)`, `idCell/nameCell/lastNameCell(row)`, `rowCheckbox(row)`, `deleteSelectedButton`, `deleteButton(row)`, profile `saveButton`, `notFoundMessage`) |
| `employeeFirstName` | a unique `QA-` first name for an employee the test adds; every employee with it is deleted after the test through the API (`deleteQaEmployees()` in `helpers/pim-api.ts`, which throws if one is left) |
| `ownEmployee` | a new PIM employee (`firstName` = `employeeFirstName`, `lastName` "QA-Employee", own `employeeId`, `empNumber`), added through Add Employee with its own fixture timeout; a refused Save fails with the field messages; a Save with no answer in 30 s fails only after the server's answer to the save (so the teardown can delete a slow save) |
| `systemUsersPage`, `addUserPage` | Admin > User Management (`searchByUsername()`, `userRow(username)`, `roleCell/employeeNameCell/statusCell(row)`, `deleteButton(row)` (from `ListPage`); `addEssUser({ employeeFirstName, username, password })` picks role ESS, the employee's hint and Enabled, `employeeHint(firstName)`, `fieldMessages`) |
| `ownUsername` | a unique `QA-` username for a system user the test adds; every user with it is deleted after the test through the API (`deleteQaUsers()` in `helpers/admin-api.ts`), always before the employee (depends on `employeeFirstName`). Its teardown blocks a user save the page has not sent yet and waits for one already sent, so a test that saves the user itself (TC-ADM-001) leaves nothing |
| `ownSystemUser` | a new ESS user (`username` = `ownUsername`, Enabled) for an `ownEmployee`, added through Add User with `testPassword()` (made up per run, never printed); own fixture timeout; refused / no-answer handling as `ownEmployee`. Never edit or delete the main test user (`env.username`, the shared "Admin") |

Add a row for every new fixture. A fixture prepares before the test and cleans up after it, even on failure:

```typescript
savedItem: async ({ page }, use) => {
  const item = await createItem(page.request, uniqueName());   // setup through the app's API is fine
  await use(item);
  await deleteItem(page.request, item.id);                     // always runs, also after a failure
},
```

- Names: `uniqueName()` (`QA-` + a unique part). Only `QA-` data may ever be deleted by clean-up.
- Clean-up of created data goes in a fixture's teardown (after `await use()`), not in a `finally` inside the test:
  a `finally` shares the test's time and is cut off when the test times out; a teardown gets its own time.
- Unique fields the app pre-fills with "the next free value" (OrangeHRM Employee Id) clash between parallel tests:
  set your own unique value (`uniqueEmployeeId()`).
- Shared account state: take a lock with `acquireAccountLock('<name>')` and release it in `finally` (or in a
  fixture for the whole test); record the lock name in `.claude/qa-project-context.md`.
- New fixture only when several specs need the same setup; otherwise set up in the test.

## Assertions

```typescript
await expect(page).toHaveURL(new RegExp(`/items/${id}$`));
await expect(itemPage.toast).toHaveText(MESSAGES.created);         // texts used by several tests
await expect(itemPage.title).toHaveText(name);                     // exact, also fails when missing
await expect(itemPage.saveButton).toHaveAttribute('aria-disabled', 'true');
await expect(itemPage.nameError).toHaveText(MESSAGES.nameTooShort);
await expect(itemPage.listedItem(oldName)).toHaveCount(0);         // something is gone
await page.reload();                                               // then the same checks again
```

- Persistence: reload (wait for the page's data request, started before `page.reload()`, awaited after it) and
  repeat the check. Waiting for an element is not always enough: some apps first render cached data.
- Counts and totals change with data: compare two places on the page, never a hard-coded total.
- "Nothing was sent / saved": watch the requests (`page.on('request')` filtered by URL and method) for
  `TIMEOUT.noRequest`, with a comment why.
- Slow environment: named waits from `TIMEOUT`, never numbers: the first wait of a slow page
  `{ timeout: TIMEOUT.page }`, an answer after an action `TIMEOUT.response`, the describe
  `test.describe.configure({ timeout: TIMEOUT.test })`.
- Texts: several tests check the same text -> a `MESSAGES` object in `<area>-texts.ts`; a long text one test checks
  stays in that test, so the expected value is visible where it is checked.

## Mocking server errors

Only to test the app's handling, never to make a real flow pass:

```typescript
await page.route(/\/items\/\d+\/?$/, (route) =>
  route.request().method() === 'DELETE'
    ? route.fulfill({ status: 500, contentType: 'text/html', body: '<h1>Server Error</h1>' })
    : route.fallback(),
);
// lost connection: route.abort('internetdisconnected')
```

Put reusable mocks in `src/ui/helpers/<area>-network.ts`.

## Tags

- Top-level describe: `{ tag: '@critical' }` (login/session, payments, data ownership), `{ tag: '@standard' }` or
  `{ tag: '@slow' }`.
- A case that fails now because of a dev-confirmed bug: `test('<title>', { tag: '@known-bug' }, async (...) => {`
  and a comment naming the bug. Unconfirmed bug: no tag, the test fails, report it.
- Real form logins with a CAPTCHA cannot run in CI: `test.skip(!!process.env.CI, '<why>')`.

## When a test fails

1. Environment first: a slow login, page or 502/504 means the test environment is overloaded - rerun that
   browser alone before judging. All three browsers at once can overload it.
2. Classify, then fix:

| Class | Signal | Fix |
|---|---|---|
| Timing | timeout, passes on retry | wait for the right element/response, longer first wait; never `waitForTimeout` |
| Data | fails with other tests, passes alone | own data, unique names, a lock for shared account state |
| Locator | element not found / strict mode (2 elements) | scope the locator, check the DOM |
| App bug | the app does something else than the case | keep the test, report the bug with steps (`bug-reports.md` after asking) |

3. Never loosen an assertion, add retries or skip a test to make it pass.

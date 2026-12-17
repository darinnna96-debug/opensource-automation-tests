// Area: login - the session with the test's own login: logout, Back after logout, return after login.
// Basis: explorations/login.md (2026-12-17, charters 5 and 6, session log #24-#30), test-cases/login.md.
// Cases: TC-LOG-022, TC-LOG-023, TC-LOG-024.
// Data: the main test account from .env, logged in by each test in its own browser context. Logout ends only that
// session (seen #26), never the shared saved session. Nothing is created.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { LOGIN_TEXTS } from '@ui/helpers/login-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { LOGGED_OUT } from '@ui/helpers/session';

const loginUrl = urlEndingWith(env.loginPath);
const dashboardUrl = urlEndingWith(APP_PATHS.dashboard);
const employeeListUrl = urlEndingWith(APP_PATHS.employeeList);

test.describe('Session with its own login', { tag: '@critical' }, () => {
  // Own login in a fresh context: a logout here must never end the saved session the other tests use.
  test.use({ storageState: LOGGED_OUT });
  // Own login plus up to 6 slow page loads per test: more than the default test timeout allows.
  test.describe.configure({ timeout: TIMEOUT.slowTest });
  // Skipped only locally: in CI a missing secret must fail the run.
  test.skip(
    !process.env.CI && (!env.userEmail || !env.userPassword),
    'TEST_USER_EMAIL/PASSWORD not set',
  );

  test.describe('Logout', () => {
    test.beforeEach(async ({ page, loginPage, appHeader }) => {
      await loginPage.open();
      await loginPage.login(env.userEmail, env.userPassword);
      await expect(page).toHaveURL(dashboardUrl, { timeout: TIMEOUT.page });
      await expect(appHeader.userMenu).toBeVisible({ timeout: TIMEOUT.page });
    });

    // TC-LOG-022: logout shows the empty login page and really ends the session.
    test('User logs out and sees the login page', async ({ page, loginPage, appHeader }) => {
      await appHeader.userMenu.click();
      await expect(appHeader.logoutItem).toBeVisible();

      await appHeader.logoutItem.click();
      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      await expect(loginPage.title).toHaveText(LOGIN_TEXTS.loginTitle, { timeout: TIMEOUT.page });
      await expect(loginPage.usernameInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');
      await expect(loginPage.errorAlert).toHaveCount(0);

      // The session is gone on the server: a protected page sends the user back to the login page.
      await page.goto(APP_PATHS.dashboard);
      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
      await expect(appHeader.topBar).toHaveCount(0);
    });

    // TC-LOG-023
    test('Logged-out user cannot go back to the logged-in pages with the Back button', async ({
      page,
      loginPage,
      appHeader,
    }) => {
      await appHeader.logout();
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });

      await page.goBack();
      // Chromium and Firefox first show the page they kept for a moment (Q-12): check only the final state,
      // not which page Back opened (it differs per browser).
      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
      await expect(appHeader.topBar).toHaveCount(0, { timeout: TIMEOUT.page });

      // A reload asks the server, not the browser's kept page: the session must really be gone.
      await page.reload();
      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
    });
  });

  // TC-LOG-024
  test('User returns to the page they first opened after logging in', async ({
    page,
    loginPage,
    appHeader,
  }) => {
    await page.goto(APP_PATHS.employeeList);
    await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
    await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });

    await loginPage.login(env.userEmail, env.userPassword);

    await expect(page).toHaveURL(employeeListUrl, { timeout: TIMEOUT.page });
    await expect(appHeader.pageTitle).toHaveText(LOGIN_TEXTS.pimTitle, { timeout: TIMEOUT.page });
  });
});

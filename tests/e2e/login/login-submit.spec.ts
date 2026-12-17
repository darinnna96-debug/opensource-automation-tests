// Area: login - submitting the login form.
// Basis: explorations/login.md (2026-12-17), test-cases/login.md.
// Cases: TC-LOG-014, TC-LOG-008, TC-LOG-009, TC-LOG-010, TC-LOG-011.
// Data: the main test account from .env; fake QA- usernames/password for the failed logins. Nothing is created.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { LOGIN_TEXTS } from '@ui/helpers/login-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { LOGGED_OUT } from '@ui/helpers/session';
import { QA_PREFIX, UNKNOWN_USER } from '@ui/helpers/test-data';

const loginUrl = urlEndingWith(env.loginPath);
const dashboardUrl = urlEndingWith(APP_PATHS.dashboard);
// 303 characters: the Username field has no maxlength (explorations/login.md #18).
const longUsername = `${QA_PREFIX}${'x'.repeat(300)}`;

test.describe('Login form', { tag: '@critical' }, () => {
  test.use({ storageState: LOGGED_OUT });
  test.describe.configure({ timeout: TIMEOUT.test });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // TC-LOG-014: the main flow every other test depends on.
  test('User logs in successfully with valid credentials', async ({ page, loginPage, appHeader }) => {
    // Skipped only locally: in CI a missing secret must fail the run, not hide the main login check.
    test.skip(!process.env.CI && (!env.userEmail || !env.userPassword), 'TEST_USER_EMAIL/PASSWORD not set');

    await loginPage.login(env.userEmail, env.userPassword);

    await expect(page).toHaveURL(dashboardUrl, { timeout: TIMEOUT.page });
    // The page draws after the URL changes: the first element gets the slow-page wait.
    await expect(appHeader.pageTitle).toHaveText(LOGIN_TEXTS.dashboardTitle, { timeout: TIMEOUT.page });
    // The user's name is shared demo data that others change: only check the menu is there.
    await expect(appHeader.userMenu).toBeVisible();

    await page.reload();
    await expect(page).toHaveURL(dashboardUrl);
    await expect(appHeader.userMenu).toBeVisible({ timeout: TIMEOUT.page });
  });

  // TC-LOG-008: a wrong login must never log the user in.
  test('User cannot log in with an unknown username and sees "Invalid credentials"', async ({
    page,
    loginPage,
    appHeader,
  }) => {
    await loginPage.login(UNKNOWN_USER.username, UNKNOWN_USER.password);

    await expect(loginPage.errorAlert).toHaveText(LOGIN_TEXTS.invalidCredentials, {
      timeout: TIMEOUT.response,
    });
    await expect(page).toHaveURL(loginUrl);
    await expect(appHeader.topBar).toHaveCount(0);
  });

  // TC-LOG-009
  test('User sees both login fields empty after a failed login', async ({ loginPage }) => {
    await loginPage.login(UNKNOWN_USER.username, UNKNOWN_USER.password);

    await expect(loginPage.errorAlert).toHaveText(LOGIN_TEXTS.invalidCredentials, {
      timeout: TIMEOUT.response,
    });
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.passwordInput).toHaveValue('');
  });

  // TC-LOG-010
  test('User no longer sees "Invalid credentials" after reloading the login page', async ({ page, loginPage }) => {
    await loginPage.login(UNKNOWN_USER.username, UNKNOWN_USER.password);
    await expect(loginPage.errorAlert).toHaveText(LOGIN_TEXTS.invalidCredentials, {
      timeout: TIMEOUT.response,
    });

    await page.reload();
    // Wait for the redrawn form first: during the reload "no alert" would be true too early.
    await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
    await expect(loginPage.errorAlert).toHaveCount(0);
  });

  // TC-LOG-011: a very long username is still checked like any other (no length message).
  test('User with a 303-character username sees "Invalid credentials"', async ({ loginPage }) => {
    await loginPage.login(longUsername, UNKNOWN_USER.password);

    await expect(loginPage.errorAlert).toHaveText(LOGIN_TEXTS.invalidCredentials, {
      timeout: TIMEOUT.response,
    });
    await expect(loginPage.usernameError).toHaveCount(0);
  });
});

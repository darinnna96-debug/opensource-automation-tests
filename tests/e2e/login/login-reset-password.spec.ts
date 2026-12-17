// Reset Password page; a reset is never requested, it would act on a real account (TC-LOG-018 to 020).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { LOGIN_TEXTS } from '@ui/helpers/login-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { LOGGED_OUT } from '@ui/helpers/session';

const resetPasswordUrl = urlEndingWith(APP_PATHS.resetPassword);
const loginUrl = urlEndingWith(env.loginPath);

test.describe('Reset password', { tag: '@critical' }, () => {
  test.use({ storageState: LOGGED_OUT });
  // The login page can be slow to load on the demo.
  test.describe.configure({ timeout: TIMEOUT.test });

  // TC-LOG-018
  test('User opens the Reset Password page from "Forgot your password?"', async ({
    page,
    loginPage,
    resetPasswordPage,
  }) => {
    await loginPage.open();
    await loginPage.forgotPasswordLink.click();

    await expect(page).toHaveURL(resetPasswordUrl, { timeout: TIMEOUT.page });
    await expect(resetPasswordPage.title).toHaveText(LOGIN_TEXTS.resetPasswordTitle, {
      timeout: TIMEOUT.page,
    });
  });

  // TC-LOG-019
  test('User sees "Required" when asking for a password reset with an empty username', async ({
    page,
    resetPasswordPage,
  }) => {
    await resetPasswordPage.open();
    await resetPasswordPage.resetButton.click();

    await expect(resetPasswordPage.usernameError).toHaveText(LOGIN_TEXTS.required);
    await expect(page).toHaveURL(resetPasswordUrl);
  });

  // TC-LOG-020
  test('User goes back to the login page with Cancel on Reset Password', async ({
    page,
    loginPage,
    resetPasswordPage,
  }) => {
    await resetPasswordPage.open();
    await resetPasswordPage.cancelButton.click();

    await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
    await expect(loginPage.passwordInput).toBeVisible({ timeout: TIMEOUT.page });
  });
});

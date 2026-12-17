// Area: login - field checks of the login form before anything is sent.
// Basis: explorations/login.md (2026-12-17, session log #2, #4-#7), test-cases/login.md.
// Cases: TC-LOG-001, TC-LOG-002, TC-LOG-003, TC-LOG-004, TC-LOG-005, TC-LOG-007.
// Data: username `QA-user` / 3 spaces / `Q`, never submitted to the server. Nothing is created.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { LOGIN_TEXTS } from '@ui/helpers/login-texts';
import { urlEndingWith } from '@ui/helpers/app-paths';
import { watchLoginRequest } from '@ui/helpers/login-network';
import { LOGGED_OUT } from '@ui/helpers/session';

const loginUrl = urlEndingWith(env.loginPath);

test.describe('Login form validation', { tag: '@critical' }, () => {
  test.use({ storageState: LOGGED_OUT });
  test.describe.configure({ timeout: TIMEOUT.test });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // TC-LOG-001
  test('User sees "Required" under both fields when logging in with empty fields', async ({
    page,
    loginPage,
  }) => {
    // Request check: the UI cannot show that the form never reached the server.
    const loginSent = watchLoginRequest(page);

    await loginPage.submitButton.click();

    await expect(loginPage.usernameError).toHaveText(LOGIN_TEXTS.required);
    await expect(loginPage.passwordError).toHaveText(LOGIN_TEXTS.required);
    await expect(page).toHaveURL(loginUrl);
    expect(await loginSent, 'the empty login form must not be sent').toBe(false);
  });

  // TC-LOG-002
  test('User sees "Required" only under Password when only the username is filled', async ({
    page,
    loginPage,
  }) => {
    await loginPage.usernameInput.fill('QA-user');
    await loginPage.submitButton.click();

    await expect(loginPage.passwordError).toHaveText(LOGIN_TEXTS.required);
    await expect(loginPage.usernameError).toHaveCount(0);
    await expect(page).toHaveURL(loginUrl);
  });

  // TC-LOG-003: spaces only count as an empty username.
  test('User sees "Required" under Username when it contains only spaces', async ({ page, loginPage }) => {
    await loginPage.usernameInput.fill('   ');
    await loginPage.submitButton.click();

    await expect(loginPage.usernameError).toHaveText(LOGIN_TEXTS.required);
    await expect(page).toHaveURL(loginUrl);
  });

  // TC-LOG-004: the message follows the field's value without a new submit.
  test(`User's "Required" message goes away when they type and comes back when they clear the field`, async ({
    loginPage,
  }) => {
    await loginPage.submitButton.click();
    await expect(loginPage.usernameError).toHaveText(LOGIN_TEXTS.required);

    await loginPage.usernameInput.fill('Q');
    await expect(loginPage.usernameError).toHaveCount(0);
    await expect(loginPage.passwordError).toHaveText(LOGIN_TEXTS.required);

    await loginPage.usernameInput.clear();
    await expect(loginPage.usernameError).toHaveText(LOGIN_TEXTS.required);
  });

  // TC-LOG-005: "Required" appears only after a submit, so it proves Enter submitted the form.
  test('User can submit the login form with Enter', async ({ page, loginPage }) => {
    await loginPage.usernameInput.click();
    await page.keyboard.press('Enter');

    await expect(loginPage.usernameError).toHaveText(LOGIN_TEXTS.required);
  });

  // TC-LOG-007
  test("User's password is hidden while typing", async ({ loginPage }) => {
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });
});

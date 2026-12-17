import type { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { BasePage } from './base-page';

// OrangeHRM "Reset Password" page, reached from "Forgot your password?" on the login page.
export class ResetPasswordPage extends BasePage {
  readonly title: Locator;
  readonly usernameInput: Locator;
  readonly usernameError: Locator;
  readonly resetButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('.orangehrm-forgot-password-title');
    this.usernameInput = page.locator('form input[name="username"]');
    this.usernameError = this.messageUnder(this.usernameInput);
    this.resetButton = page.locator(
      'form button[type="submit"].orangehrm-forgot-password-button--reset',
    );
    this.cancelButton = page.locator(
      'form button[type="button"].orangehrm-forgot-password-button--cancel',
    );
  }

  // Opens the page directly and waits until the form is drawn (the demo can be slow).
  async open(): Promise<void> {
    await this.goto(APP_PATHS.resetPassword);
    await this.usernameInput.waitFor({ timeout: TIMEOUT.page });
  }
}

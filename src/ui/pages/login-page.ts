import type { Locator, Page } from '@playwright/test';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { BasePage } from './base-page';

// OrangeHRM login form (attributes seen on the live page; no data-testid in the app, no visible text used).
export class LoginPage extends BasePage {
  readonly title: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorAlert: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly forgotPasswordLink: Locator;
  readonly socialLinks: Locator;

  constructor(page: Page) {
    super(page);
    // The "Login" heading above the form.
    this.title = page.locator('.orangehrm-login-title');
    this.usernameInput = page.locator('form input[name="username"]');
    this.passwordInput = page.locator('form input[name="password"]');
    this.submitButton = page.locator('form button[type="submit"]');
    // The alert above the form after a failed login ("Invalid credentials"); role attribute, not OXD classes.
    this.errorAlert = page.locator('.orangehrm-login-error [role="alert"]');
    this.usernameError = this.messageUnder(this.usernameInput);
    this.passwordError = this.messageUnder(this.passwordInput);
    // "Forgot your password?" is a plain <p>, not a link (explorations/login.md Q-3).
    this.forgotPasswordLink = page.locator('.orangehrm-login-forgot-header');
    // OrangeHRM's social-media links under the form (LinkedIn, Facebook, Twitter, YouTube).
    this.socialLinks = page.locator('.orangehrm-login-footer-sm a');
  }

  // Opens the login page (LOGIN_PATH) and waits until the form is drawn (the demo can be slow).
  async open(): Promise<void> {
    await this.goto(env.loginPath);
    await this.usernameInput.waitFor({ timeout: TIMEOUT.page });
  }

  // Fills the username/password fields and submits the form.
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

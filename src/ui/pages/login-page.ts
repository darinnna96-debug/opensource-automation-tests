import { Locator, Page } from '@playwright/test';
import { env } from '@config/env';
import { BasePage } from './base-page';

// STARTER: generic attribute locators that fit most login forms. Replace them with the ones found by
// /explore-feature login (no visible text: the UI language can change).
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('form input[type="email"], form input[name="email"]').first();
    this.passwordInput = page.locator('form input[type="password"]').first();
    this.submitButton = page.locator('form button[type="submit"]').first();
  }

  // Opens the login page (LOGIN_PATH, default /login).
  async open(): Promise<void> {
    await this.goto(env.loginPath);
  }

  // Fills the email/password fields and submits the form.
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}

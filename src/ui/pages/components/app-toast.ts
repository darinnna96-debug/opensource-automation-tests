import { Locator, Page } from '@playwright/test';

// The toasts at the bottom left after an action; they close by themselves after a few seconds, so check them
// right after the action (explorations/pim.md "Toasts").
export class AppToast {
  readonly successTitle: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    const success = page.locator('.oxd-toast--success');
    this.successTitle = success.locator('.oxd-text--toast-title');
    this.successMessage = success.locator('.oxd-text--toast-message');
  }
}

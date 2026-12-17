import type { Locator, Page } from '@playwright/test';

// The toasts at the bottom left after an action; they close by themselves after a few seconds, so check them
// right after the action (explorations/pim.md "Toasts").
export class AppToast {
  readonly successTitle: Locator;
  readonly successMessage: Locator;
  readonly infoTitle: Locator;
  readonly infoMessage: Locator;
  readonly errorTitle: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    const success = page.locator('.oxd-toast--success');
    this.successTitle = success.locator('.oxd-text--toast-title');
    this.successMessage = success.locator('.oxd-text--toast-message');
    // The blue toast, e.g. after a search without a match.
    const info = page.locator('.oxd-toast--info');
    this.infoTitle = info.locator('.oxd-text--toast-title');
    this.infoMessage = info.locator('.oxd-text--toast-message');
    // The red toast, e.g. when the logged-in user tries to delete their own system user.
    const error = page.locator('.oxd-toast--error');
    this.errorTitle = error.locator('.oxd-text--toast-title');
    this.errorMessage = error.locator('.oxd-text--toast-message');
  }
}

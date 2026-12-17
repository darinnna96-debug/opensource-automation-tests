import { Locator, Page } from '@playwright/test';

// The top bar of every page after login; a logged-out user never sees it.
export class AppHeader {
  readonly topBar: Locator;
  readonly pageTitle: Locator;
  readonly userMenu: Locator;

  constructor(page: Page) {
    this.topBar = page.locator('.oxd-topbar-header');
    // The module name on the left of the top bar ("Dashboard", "PIM" ...).
    this.pageTitle = this.topBar.locator('.oxd-topbar-header-breadcrumb-module');
    // The user's photo and name on the right; opens the user dropdown.
    this.userMenu = this.topBar.locator('.oxd-userdropdown-tab');
  }
}

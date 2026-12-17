import type { Locator, Page } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';

// The top bar of every page after login; a logged-out user never sees it.
export class AppHeader {
  readonly topBar: Locator;
  readonly pageTitle: Locator;
  readonly userMenu: Locator;
  readonly logoutItem: Locator;

  constructor(page: Page) {
    this.topBar = page.locator('.oxd-topbar-header');
    // The module name on the left of the top bar ("Dashboard", "PIM" ...).
    this.pageTitle = this.topBar.locator('.oxd-topbar-header-breadcrumb-module');
    // The user's photo and name on the right; opens the user dropdown.
    this.userMenu = this.topBar.locator('.oxd-userdropdown-tab');
    // Logout in the user dropdown, found by its link.
    this.logoutItem = page.locator(`.oxd-userdropdown-link[href="${APP_PATHS.logout}"]`);
  }

  // Opens the user menu and clicks Logout. Ends the session it is done in: never with the shared saved session.
  async logout(): Promise<void> {
    await this.userMenu.click();
    await this.logoutItem.click();
  }
}

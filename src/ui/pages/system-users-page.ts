import type { Locator, Page } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { ListPage } from './list-page';

// Admin > User Management, the System Users list (explorations/admin-user-management.md "System Users list").
export class SystemUsersPage extends ListPage {
  readonly usernameFilter: Locator;

  constructor(page: Page) {
    super(page);
    // Username is the first filter field (position).
    this.usernameFilter = this.filterFields.nth(0).locator('input');
  }

  // Opens the System Users list and waits for its rows.
  async open(): Promise<void> {
    await this.goto(APP_PATHS.systemUsers);
    await this.waitForRows();
  }

  // Types a username and searches (exact match, letter case ignored).
  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilter.fill(username);
    await this.searchButton.click();
  }

  // The row whose Username is exactly this username.
  userRow(username: string): Locator {
    return this.rowWith(1, username);
  }

  // A row's cells by column: 0 is the checkbox, then Username, User Role, Employee Name, Status.
  roleCell(row: Locator): Locator {
    return this.cell(row, 2);
  }

  employeeNameCell(row: Locator): Locator {
    return this.cell(row, 3);
  }

  statusCell(row: Locator): Locator {
    return this.cell(row, 4);
  }
}

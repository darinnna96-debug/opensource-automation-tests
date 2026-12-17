import { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { xpathString } from '@ui/helpers/test-data';
import { BasePage } from './base-page';

// Admin > User Management, the System Users list (explorations/admin-user-management.md "System Users list").
// The list is shared demo data: find rows by the test's own username, never by position or totals.
export class SystemUsersPage extends BasePage {
  readonly usernameFilter: Locator;
  readonly searchButton: Locator;
  readonly recordCount: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    const filter = page.locator('.oxd-table-filter');
    // The filter inputs have no name attribute: Username is the first cell of the filter grid (position).
    this.usernameFilter = filter.locator('.oxd-grid-item').nth(0).locator('input');
    this.searchButton = filter.locator('button[type="submit"]');
    // "(n) Records Found", "(1) Record Found" or "No Records Found" above the table.
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
  }

  // Opens the System Users list and waits for its rows.
  async open(): Promise<void> {
    await this.goto(APP_PATHS.systemUsers);
    await this.waitForRows();
  }

  // Waits until the first rows are drawn (after open or a reload).
  async waitForRows(): Promise<void> {
    await this.rows.first().waitFor({ timeout: TIMEOUT.page });
  }

  // Types a username and searches (exact match, letter case ignored).
  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilter.fill(username);
    await this.searchButton.click();
  }

  // The row whose Username cell is exactly this username.
  userRow(username: string): Locator {
    return this.rows.filter({
      has: this.page.locator(`xpath=.//div[@role="cell"][2][normalize-space(.)=${xpathString(username)}]`),
    });
  }

  // A row's cells by column (position): 1st is the checkbox, then Username, User Role, Employee Name, Status.
  roleCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(2);
  }

  employeeNameCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(3);
  }

  statusCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(4);
  }

  // A row's Delete button, by its trash icon (here Delete comes before Edit, unlike PIM).
  deleteButton(row: Locator): Locator {
    return row.locator('.oxd-table-cell-actions button:has(.bi-trash)');
  }
}

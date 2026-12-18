import type { Locator, Page } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { ListPage } from './list-page';
import { ROLE_OPTION } from './user-form-page';

// Admin > User Management, the System Users list (explorations/admin-user-management.md "System Users list").
export class SystemUsersPage extends ListPage {
  readonly usernameFilter: Locator;
  readonly roleFilter: Locator;
  readonly employeeNameFilter: Locator;
  readonly nameHints: Locator;
  private readonly selectOptions: Locator;

  constructor(page: Page) {
    super(page);
    // Filter fields by position: Username, User Role, Employee Name, Status.
    this.usernameFilter = this.filterFields.nth(0).locator('input');
    this.roleFilter = this.filterFields.nth(1).locator('.oxd-select-text');
    this.employeeNameFilter = this.filterFields.nth(2).locator('input');
    // The Employee Name hints; "Searching...." is shown first, then the matching employees.
    this.nameHints = page.locator('.oxd-autocomplete-dropdown [role="option"]');
    // The options of the open select list.
    this.selectOptions = page.locator('.oxd-select-dropdown [role="option"]');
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

  // Picks a User Role and searches.
  async searchByRole(option: (typeof ROLE_OPTION)[keyof typeof ROLE_OPTION]): Promise<void> {
    await this.roleFilter.click();
    await this.selectOptions.nth(option).click();
    await this.searchButton.click();
  }

  // Types a name key by key, so the hints open (the search needs a picked hint).
  async typeEmployeeNameForHints(name: string): Promise<void> {
    await this.employeeNameFilter.pressSequentially(name);
  }

  // The row whose Username is exactly this username.
  userRow(username: string): Locator {
    return this.rowWith(1, username);
  }

  // A row's Edit button, by its pencil icon (the order of the icons differs from PIM).
  editButton(row: Locator): Locator {
    return row.locator('.oxd-table-cell-actions button:has(.bi-pencil-fill)');
  }

  // The User Role cell of every row shown (3rd cell: after the checkbox and Username).
  roleCells(): Locator {
    return this.rows.locator('[role="cell"]:nth-child(3)');
  }

  // A row's cells by column: 0 is the checkbox, then Username, User Role, Employee Name, Status.
  usernameCell(row: Locator): Locator {
    return this.cell(row, 1);
  }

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

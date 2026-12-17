import { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { xpathString } from '@ui/helpers/test-data';
import { BasePage } from './base-page';

// PIM > Employee List (explorations/pim.md "Employee List"). The list is shared demo data: find rows by the
// test's own names, never by position or totals.
export class EmployeeListPage extends BasePage {
  readonly nameFilter: Locator;
  readonly employeeIdFilter: Locator;
  readonly searchButton: Locator;
  readonly recordCount: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    const filter = page.locator('.oxd-table-filter');
    // The filter inputs have no name attribute: by their place in the filter grid (Name 1st, Employee Id 2nd).
    this.nameFilter = filter.locator('.oxd-grid-item').nth(0).locator('input');
    this.employeeIdFilter = filter.locator('.oxd-grid-item').nth(1).locator('input');
    this.searchButton = filter.locator('button[type="submit"]');
    // "(n) Records Found", "(1) Record Found" or "No Records Found" above the table.
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
  }

  // Opens the Employee List and waits for its rows.
  async open(): Promise<void> {
    await this.goto(APP_PATHS.employeeList);
    await this.waitForRows();
  }

  // Waits until the first rows are drawn (after open or a reload).
  async waitForRows(): Promise<void> {
    await this.rows.first().waitFor({ timeout: TIMEOUT.page });
  }

  // Types a name in Employee Name without picking a hint, and searches (partial match on the name).
  async searchByName(name: string): Promise<void> {
    await this.nameFilter.fill(name);
    // Closes the name hints, which can cover the Search button.
    await this.nameFilter.press('Escape');
    await this.searchButton.click();
  }

  // Types an Employee Id and searches (exact match).
  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdFilter.fill(employeeId);
    await this.searchButton.click();
  }

  // A row's cells by column (position): 1st is the checkbox, then Id, First (& Middle) Name, Last Name.
  idCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(1);
  }

  nameCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(2);
  }

  lastNameCell(row: Locator): Locator {
    return row.locator('.oxd-table-cell').nth(3);
  }

  // The row whose First (& Middle) Name cell is exactly this name (an employee without a middle name).
  employeeRow(firstName: string): Locator {
    return this.rows.filter({
      has: this.page.locator(
        `xpath=.//div[@role="cell"][normalize-space(.)=${xpathString(firstName)}]`,
      ),
    });
  }

  // A row's Delete button: the row actions are icons only, Edit 1st, Delete 2nd (position).
  deleteButton(row: Locator): Locator {
    return row.locator('.oxd-table-cell-actions button').nth(1);
  }
}

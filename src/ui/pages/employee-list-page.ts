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
  readonly resetButton: Locator;
  readonly nameHints: Locator;
  readonly recordCount: Locator;
  readonly deleteSelectedButton: Locator;
  readonly rows: Locator;
  readonly pageButtons: Locator;

  constructor(page: Page) {
    super(page);
    const filter = page.locator('.oxd-table-filter');
    // The filter inputs have no name attribute: by their place in the filter grid (Name 1st, Employee Id 2nd).
    this.nameFilter = filter.locator('.oxd-grid-item').nth(0).locator('input');
    this.employeeIdFilter = filter.locator('.oxd-grid-item').nth(1).locator('input');
    this.searchButton = filter.locator('button[type="submit"]');
    this.resetButton = filter.locator('button[type="reset"]');
    // The Employee Name hints; "Searching...." is shown first, then the matching employees.
    this.nameHints = page.locator('.oxd-autocomplete-dropdown [role="option"]');
    // "(n) Records Found", "(1) Record Found", "No Records Found" or "(1) Record Selected" above the table.
    const countArea = page.locator('.orangehrm-horizontal-padding');
    this.recordCount = countArea.locator('.oxd-text--span');
    // Shown next to the count while a row is ticked (bulk delete: never clicked by the tests).
    this.deleteSelectedButton = countArea.locator('button.oxd-button--label-danger');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
    // The page number buttons, page 1 first (position; the previous / next arrows are not included).
    this.pageButtons = page.locator(
      'nav[aria-label="Pagination Navigation"] .oxd-pagination-page-item--page',
    );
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

  // Types a name key by key, so the hints open (fill() alone did not always open them).
  async typeNameForHints(name: string): Promise<void> {
    await this.nameFilter.pressSequentially(name);
  }

  // A row's checkbox: the box the user clicks (it ticks the input inside the same label).
  rowCheckbox(row: Locator): Locator {
    return row.locator('.oxd-checkbox-input');
  }

  // A row's Delete button: the row actions are icons only, Edit 1st, Delete 2nd (position).
  deleteButton(row: Locator): Locator {
    return row.locator('.oxd-table-cell-actions button').nth(1);
  }
}

import type { Locator, Page } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { ListPage } from './list-page';

// PIM > Employee List (explorations/pim.md "Employee List").
export class EmployeeListPage extends ListPage {
  readonly nameFilter: Locator;
  readonly employeeIdFilter: Locator;
  readonly resetButton: Locator;
  readonly nameHints: Locator;
  readonly deleteSelectedButton: Locator;
  readonly pageButtons: Locator;

  constructor(page: Page) {
    super(page);
    // Filter fields by position: Employee Name 1st, Employee Id 2nd.
    this.nameFilter = this.filterFields.nth(0).locator('input');
    this.employeeIdFilter = this.filterFields.nth(1).locator('input');
    this.resetButton = this.filter.locator('button[type="reset"]');
    // The Employee Name hints; "Searching...." is shown first, then the matching employees.
    this.nameHints = page.locator('.oxd-autocomplete-dropdown [role="option"]');
    // Shown next to the count while a row is ticked (bulk delete: never clicked by the tests).
    this.deleteSelectedButton = page.locator(
      '.orangehrm-horizontal-padding button.oxd-button--label-danger',
    );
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

  // Types a name in Employee Name without picking a hint, and searches (partial match on the name).
  async searchByName(name: string): Promise<void> {
    await this.nameFilter.fill(name);
    // Closes the name hints, which can cover the Search button.
    await this.nameFilter.press('Escape');
    await this.searchButton.click();
  }

  // Types a name key by key, so the hints open (fill() alone did not always open them).
  async typeNameForHints(name: string): Promise<void> {
    await this.nameFilter.pressSequentially(name);
  }

  // Types an Employee Id and searches (exact match).
  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdFilter.fill(employeeId);
    await this.searchButton.click();
  }

  // The row whose First (& Middle) Name is exactly this first name (an employee without a middle name).
  employeeRow(firstName: string): Locator {
    return this.rowWith(2, firstName);
  }

  // A row's cells by column: 0 is the checkbox, then Id, First (& Middle) Name, Last Name.
  idCell(row: Locator): Locator {
    return this.cell(row, 1);
  }

  nameCell(row: Locator): Locator {
    return this.cell(row, 2);
  }

  lastNameCell(row: Locator): Locator {
    return this.cell(row, 3);
  }

  // A row's checkbox: the box the user clicks (it ticks the input inside the same label).
  rowCheckbox(row: Locator): Locator {
    return row.locator('.oxd-checkbox-input');
  }
}

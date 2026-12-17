import type { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { xpathString } from '@ui/helpers/test-data';
import { BasePage } from './base-page';

// A list page: a filter above a table (Employee List, System Users). The lists are shared demo data: find rows by
// the test's own data, never by position or totals.
export abstract class ListPage extends BasePage {
  readonly searchButton: Locator;
  readonly recordCount: Locator;
  readonly rows: Locator;
  protected readonly filter: Locator;
  // The filter's fields have no name attribute: pages pick them by position.
  protected readonly filterFields: Locator;

  constructor(page: Page) {
    super(page);
    this.filter = page.locator('.oxd-table-filter');
    this.filterFields = this.filter.locator('.oxd-grid-item');
    this.searchButton = this.filter.locator('button[type="submit"]');
    // "(n) Records Found", "(1) Record Found", "No Records Found" or "(1) Record Selected" above the table.
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
    this.rows = page.locator('.oxd-table-body .oxd-table-card');
  }

  // Waits until the first rows are drawn (after open or a reload).
  async waitForRows(): Promise<void> {
    await this.rows.first().waitFor({ timeout: TIMEOUT.page });
  }

  // A row's Delete button, by its trash icon.
  deleteButton(row: Locator): Locator {
    return row.locator('.oxd-table-cell-actions button:has(.bi-trash)');
  }

  // A row's cell by column (position; 0 is the checkbox).
  protected cell(row: Locator, column: number): Locator {
    return row.locator('.oxd-table-cell').nth(column);
  }

  // The row whose cell in this column (position; 0 is the checkbox) is exactly this text (XPath on test data).
  protected rowWith(column: number, text: string): Locator {
    const cell = `.//div[@role="cell"][${column + 1}][normalize-space(.)=${xpathString(text)}]`;
    return this.rows.filter({ has: this.page.locator(`xpath=${cell}`) });
  }
}

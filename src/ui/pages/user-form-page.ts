import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

// The select options by position (their texts can change with the UI language); 0 is "-- Select --". The same
// User Role and Status selects are in the System Users filter.
export const ROLE_OPTION = { admin: 1, ess: 2 } as const;
export const STATUS_OPTION = { enabled: 1, disabled: 2 } as const;

// The form Add User and Edit User share (explorations/admin-user-management.md "Add User", "Edit User"; no
// data-testid, no name attributes, no visible text used).
export abstract class UserFormPage extends BasePage {
  readonly title: Locator;
  readonly roleSelect: Locator;
  readonly employeeNameInput: Locator;
  readonly statusSelect: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly fieldMessages: Locator;
  readonly nameHints: Locator;
  protected readonly selectOptions: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.locator('form.oxd-form');
    this.title = page.locator('.orangehrm-main-title');
    // The fields have no name attribute: by their place in the grid (Role, Employee Name, Status, Username).
    const fields = form.locator('.oxd-grid-item');
    this.roleSelect = fields.nth(0).locator('.oxd-select-text');
    this.employeeNameInput = fields.nth(1).locator('input');
    this.statusSelect = fields.nth(2).locator('.oxd-select-text');
    this.usernameInput = fields.nth(3).locator('input');
    // Password first, Confirm Password second (position; Edit User shows them only with Change Password ticked).
    const passwords = form.locator('input[type="password"]');
    this.passwordInput = passwords.nth(0);
    this.confirmPasswordInput = passwords.nth(1);
    this.saveButton = form.locator('button[type="submit"]');
    // Messages under the fields ("Required", "Already exists", ...).
    this.fieldMessages = form.locator('.oxd-input-group__message');
    // The Employee Name hints; "Searching...." is shown first, then the employees or "No Records Found".
    this.nameHints = page.locator('.oxd-autocomplete-dropdown [role="option"]');
    // The options of the open select list.
    this.selectOptions = page.locator('.oxd-select-dropdown [role="option"]');
  }

  // Opens the Status list and picks an option.
  async pickStatus(option: (typeof STATUS_OPTION)[keyof typeof STATUS_OPTION]): Promise<void> {
    await this.statusSelect.click();
    await this.selectOptions.nth(option).click();
  }
}

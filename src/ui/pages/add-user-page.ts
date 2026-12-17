import { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { xpathString } from '@ui/helpers/test-data';
import { BasePage } from './base-page';

// The details of a new system user. The employee is found by its first name in the name hints.
export type NewUser = {
  employeeFirstName: string;
  username: string;
  password: string;
};

// Admin > User Management > Add User (explorations/admin-user-management.md "Add User"; no data-testid, no name
// attributes, no visible text used).
export class AddUserPage extends BasePage {
  readonly title: Locator;
  readonly roleSelect: Locator;
  readonly employeeNameInput: Locator;
  readonly statusSelect: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly fieldMessages: Locator;
  private readonly selectOptions: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.locator('form.oxd-form');
    this.title = page.locator('.orangehrm-main-title');
    // The fields have no name attribute: by their place in the form grid (User Role, Employee Name, Status,
    // Username).
    const fields = form.locator('.oxd-grid-item');
    this.roleSelect = fields.nth(0).locator('.oxd-select-text');
    this.employeeNameInput = fields.nth(1).locator('input');
    this.statusSelect = fields.nth(2).locator('.oxd-select-text');
    this.usernameInput = fields.nth(3).locator('input');
    // Password first, Confirm Password second (position).
    const passwords = form.locator('input[type="password"]');
    this.passwordInput = passwords.nth(0);
    this.confirmPasswordInput = passwords.nth(1);
    this.saveButton = form.locator('button[type="submit"]');
    // Messages under the fields ("Required", "Already exists", ...).
    this.fieldMessages = form.locator('.oxd-input-group__message');
    // The options of the open select list.
    this.selectOptions = page.locator('.oxd-select-dropdown [role="option"]');
  }

  // Opens Add User and waits until the form is drawn.
  async open(): Promise<void> {
    await this.goto(APP_PATHS.addUser);
    await this.usernameInput.waitFor({ timeout: TIMEOUT.page });
  }

  // The name hint of the employee with this first name (XPath on test data).
  employeeHint(firstName: string): Locator {
    return this.page.locator(
      `xpath=//div[@role="listbox"]//div[@role="option"][starts-with(normalize-space(.), ${xpathString(firstName)})]`,
    );
  }

  // Fills an ESS user that is Enabled, for the employee, and clicks Save.
  async addEssUser(user: NewUser): Promise<void> {
    await this.roleSelect.click();
    // Options by position (their text can change with the UI language): "-- Select --", "Admin", "ESS".
    await this.selectOptions.nth(2).click();
    // Typed key by key, so the hints open; the hint is picked (a typed name alone is "Invalid").
    await this.employeeNameInput.pressSequentially(user.employeeFirstName);
    await this.employeeHint(user.employeeFirstName).click({ timeout: TIMEOUT.response });
    await this.statusSelect.click();
    // "-- Select --", "Enabled", "Disabled" (position).
    await this.selectOptions.nth(1).click();
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.confirmPasswordInput.fill(user.password);
    await this.saveButton.click();
  }
}

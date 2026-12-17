import { Locator, Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { BasePage } from './base-page';

// PIM > Add Employee (explorations/pim.md "Add Employee"; no data-testid, no visible text used).
export class AddEmployeePage extends BasePage {
  readonly title: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly loginDetailsSwitch: Locator;
  readonly usernameInput: Locator;
  readonly enabledStatusRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly fieldMessages: Locator;

  constructor(page: Page) {
    super(page);
    const form = page.locator('.orangehrm-card-container form');
    // The card's first heading is its title ("Add Employee"), above the form.
    this.title = page.locator('.orangehrm-card-container h6').first();
    this.firstNameInput = form.locator('input[name="firstName"]');
    this.middleNameInput = form.locator('input[name="middleName"]');
    this.lastNameInput = form.locator('input[name="lastName"]');
    // Employee Id has no name attribute: the first cell of the form's two-column row (position).
    this.employeeIdInput = form.locator('.oxd-grid-2 .oxd-grid-item').first().locator('input');
    // Create Login Details: the visible slider of the switch (its checkbox is hidden under it).
    this.loginDetailsSwitch = form.locator('.oxd-switch-wrapper .oxd-switch-input');
    // Login fields, shown when the switch is on: the only text input with autocomplete off is Username.
    this.usernameInput = form.locator('input[autocomplete="off"]:not([type="password"])');
    this.enabledStatusRadio = form.locator('input[type="radio"][value="1"]');
    // Password first, Confirm Password second in the password row (position).
    const passwords = form.locator('.user-password-row input[type="password"]');
    this.passwordInput = passwords.nth(0);
    this.confirmPasswordInput = passwords.nth(1);
    this.saveButton = form.locator('button[type="submit"]');
    this.cancelButton = form.locator('.oxd-form-actions button.oxd-button--ghost');
    // Messages under the fields ("Required", "Employee Id already exists", ...).
    this.fieldMessages = form.locator('.oxd-input-group__message');
  }

  // Opens Add Employee and waits until the form is drawn.
  async open(): Promise<void> {
    await this.goto(APP_PATHS.addEmployee);
    await this.firstNameInput.waitFor({ timeout: TIMEOUT.page });
  }

  // Fills the first and last name (the only required fields) and the Employee Id, and clicks Save.
  async addEmployee(firstName: string, lastName: string, employeeId: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.employeeIdInput.fill(employeeId);
    await this.saveButton.click();
  }

  // Turns Create Login Details on and waits for the Username field.
  async showLoginDetails(): Promise<void> {
    await this.loginDetailsSwitch.click();
    await this.usernameInput.waitFor();
  }

  // The message under one field: the field's own input group (the name fields share an outer group, so the
  // nearest group, never "a group that has the input").
  messageUnder(input: Locator): Locator {
    return input.locator(
      'xpath=ancestor::div[contains(@class,"oxd-input-group")][1]/span[contains(@class,"oxd-input-group__message")]',
    );
  }
}

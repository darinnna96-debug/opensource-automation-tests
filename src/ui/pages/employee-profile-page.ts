import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

// An employee's profile, Personal Details tab (explorations/pim.md "Employee profile").
export class EmployeeProfilePage extends BasePage {
  readonly nameHeader: Locator;
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly saveButton: Locator;
  readonly notFoundMessage: Locator;

  constructor(page: Page) {
    super(page);
    // First name and last name above the tabs.
    this.nameHeader = page.locator('.orangehrm-edit-employee-name');
    // The first form of the page is Personal Details (Custom Fields and Attachments follow).
    const personalDetails = page.locator('.orangehrm-edit-employee-content form').first();
    this.firstNameInput = personalDetails.locator('input[name="firstName"]');
    this.middleNameInput = personalDetails.locator('input[name="middleName"]');
    this.lastNameInput = personalDetails.locator('input[name="lastName"]');
    // Saves the Personal Details section only.
    this.saveButton = personalDetails.locator('button[type="submit"]');
    // The warning shown instead of the profile when the employee does not exist ("No Records Found").
    this.notFoundMessage = page.locator(
      '.oxd-layout-context .oxd-alert[role="alert"] .oxd-alert-content-text',
    );
  }
}

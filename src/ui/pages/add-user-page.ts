import type { Locator } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { xpathString } from '@ui/helpers/test-data';
import { ROLE_OPTION, STATUS_OPTION, UserFormPage } from './user-form-page';

// The details of a new system user. The employee is found by its first name in the name hints.
export type NewUser = {
  employeeFirstName: string;
  username: string;
  password: string;
};

// Admin > User Management > Add User (the form: UserFormPage).
export class AddUserPage extends UserFormPage {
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
    await this.selectOptions.nth(ROLE_OPTION.ess).click();
    // Typed key by key, so the hints open; the hint is picked (a typed name alone is "Invalid").
    await this.employeeNameInput.pressSequentially(user.employeeFirstName);
    await this.employeeHint(user.employeeFirstName).click({ timeout: TIMEOUT.response });
    await this.pickStatus(STATUS_OPTION.enabled);
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.confirmPasswordInput.fill(user.password);
    await this.saveButton.click();
  }
}

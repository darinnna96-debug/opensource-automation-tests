// Area: PIM - Add Employee.
// Basis: explorations/pim.md (2026-12-17, session log #30, #31), test-cases/pim.md.
// Cases: TC-PIM-001, TC-PIM-013.
// Data: one employee "<employeeFirstName> QA-Employee" with its own 10-digit Employee Id, saved with the saved
// session (TC-PIM-013: typed, then cancelled), deleted after the test by the employeeFirstName fixture.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { PIM_TEXTS } from '@ui/helpers/pim-texts';
import { APP_PATHS, employeeProfileUrl, urlEndingWith } from '@ui/helpers/app-paths';
import { QA_EMPLOYEE_LAST_NAME, uniqueEmployeeId } from '@ui/helpers/test-data';

test.describe('Add an employee', { tag: '@standard' }, () => {
  // Up to 4 slow waits (Add Employee, the profile URL, its header, its form) must fit in the test's time.
  test.describe.configure({ timeout: TIMEOUT.slowTest });

  // TC-PIM-001: the smallest employee (first and last name) is saved and its profile opens.
  test('User adds an employee with a first and last name and sees their profile', async ({
    page,
    addEmployeePage,
    employeeProfilePage,
    employeeFirstName,
  }) => {
    await addEmployeePage.open();
    await expect(addEmployeePage.title).toHaveText(PIM_TEXTS.addEmployeeTitle);

    await addEmployeePage.addEmployee(employeeFirstName, QA_EMPLOYEE_LAST_NAME, uniqueEmployeeId());

    await expect(page).toHaveURL(employeeProfileUrl, { timeout: TIMEOUT.page });
    await expect(employeeProfilePage.nameHeader).toHaveText(
      `${employeeFirstName} ${QA_EMPLOYEE_LAST_NAME}`,
      { timeout: TIMEOUT.page },
    );
    // The form is filled after the page loads: wait for the saved values.
    await expect(employeeProfilePage.firstNameInput).toHaveValue(employeeFirstName, {
      timeout: TIMEOUT.response,
    });
    await expect(employeeProfilePage.lastNameInput).toHaveValue(QA_EMPLOYEE_LAST_NAME);
  });

  // TC-PIM-013: if Cancel saved the employee by mistake, the employeeFirstName fixture deletes it.
  test('User leaves Add Employee with Cancel and nothing is saved', async ({
    page,
    addEmployeePage,
    employeeListPage,
    employeeFirstName,
  }) => {
    await addEmployeePage.open();
    await addEmployeePage.firstNameInput.fill(employeeFirstName);
    await addEmployeePage.lastNameInput.fill(QA_EMPLOYEE_LAST_NAME);
    await addEmployeePage.cancelButton.click();
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.employeeList), { timeout: TIMEOUT.page });

    // The list fills its count after it loads: search only then, or the load overwrites the result.
    await employeeListPage.waitForRows();
    await employeeListPage.searchByName(employeeFirstName);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
  });
});

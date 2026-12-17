// Area: PIM - Employee profile, Personal Details.
// Basis: explorations/pim.md (2026-12-17, session log #32, #36), test-cases/pim.md.
// Cases: TC-PIM-005, TC-PIM-021.
// Data: the test's own employee (ownEmployee fixture: added through the app, deleted afterwards through the API);
// TC-PIM-021 creates nothing.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { PIM_TEXTS } from '@ui/helpers/pim-texts';
import { employeeProfilePath, urlEndingWith } from '@ui/helpers/app-paths';

test.describe('Employee profile', { tag: '@standard' }, () => {
  // The profile, the save and a reload: up to 4 slow waits; ownEmployee has its own time.
  test.describe.configure({ timeout: TIMEOUT.slowTest });

  // TC-PIM-005: a saved Personal Details change is kept by the server.
  test("User changes an employee's middle name and it stays after a reload", async ({
    page,
    ownEmployee,
    employeeProfilePage,
    appToast,
  }) => {
    const middleName = 'QA-Mid';
    await page.goto(employeeProfilePath(ownEmployee.empNumber));
    // The form is filled after the page loads: wait for the saved first name, or the load overwrites what is typed.
    await expect(employeeProfilePage.firstNameInput).toHaveValue(ownEmployee.firstName, {
      timeout: TIMEOUT.page,
    });

    await employeeProfilePage.middleNameInput.fill(middleName);
    await employeeProfilePage.saveButton.click();
    await expect(appToast.successTitle).toHaveText(PIM_TEXTS.toastSuccess, {
      timeout: TIMEOUT.response,
    });
    await expect(appToast.successMessage).toHaveText(PIM_TEXTS.toastUpdated);

    await page.reload();
    await expect(employeeProfilePage.middleNameInput).toHaveValue(middleName, {
      timeout: TIMEOUT.page,
    });
  });

  // TC-PIM-021: 999999 is far above the employee numbers seen (up to 496).
  test('User who opens an employee number that does not exist sees "No Records Found"', async ({
    page,
    employeeProfilePage,
  }) => {
    const unknownProfile = employeeProfilePath(999999);
    await page.goto(unknownProfile);

    await expect(employeeProfilePage.notFoundMessage).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.page,
    });
    await expect(page).toHaveURL(urlEndingWith(unknownProfile));
  });
});

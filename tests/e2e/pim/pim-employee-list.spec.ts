// Area: PIM - Employee List.
// Basis: explorations/pim.md (2026-12-17, session log #4, #9, #17, #33-#36), test-cases/pim.md.
// Cases: TC-PIM-002, TC-PIM-003, TC-PIM-006, TC-PIM-007.
// Data: the test's own employee (ownEmployee fixture: added through the app, deleted afterwards through the API
// if the test did not delete it).
// The list is shared demo data: rows are found by the own employee's name, never by position or totals.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { PIM_TEXTS } from '@ui/helpers/pim-texts';
import { employeeProfilePath } from '@ui/helpers/app-paths';

test.describe('Employee List', { tag: '@standard' }, () => {
  // Up to 4 slow page loads per test (list, search, reload, profile); ownEmployee has its own time.
  test.describe.configure({ timeout: TIMEOUT.slowTest });

  // TC-PIM-002: the name search is a partial match. The cells are read from the one row found, not from a row
  // picked by the name.
  test('User finds an employee by part of their name', async ({
    ownEmployee,
    employeeListPage,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(ownEmployee.firstName.slice(0, -3));
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.rows.first();
    await expect(employeeListPage.nameCell(row)).toHaveText(ownEmployee.firstName);
    await expect(employeeListPage.lastNameCell(row)).toHaveText(ownEmployee.lastName);
    await expect(employeeListPage.idCell(row)).toHaveText(ownEmployee.employeeId);
  });

  // TC-PIM-003: the Employee Id search is an exact match: the Id without its last digit finds nobody.
  test('User finds an employee by their exact Employee Id', async ({
    ownEmployee,
    employeeListPage,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByEmployeeId(ownEmployee.employeeId);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.rows.first();
    await expect(employeeListPage.idCell(row)).toHaveText(ownEmployee.employeeId);
    await expect(employeeListPage.nameCell(row)).toHaveText(ownEmployee.firstName);

    await employeeListPage.searchByEmployeeId(ownEmployee.employeeId.slice(0, -1));
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
  });

  // TC-PIM-006: a deleted employee is gone from the list, also after a reload, and from its own page.
  test('User deletes an employee from the Employee List', async ({
    page,
    ownEmployee,
    employeeListPage,
    employeeProfilePage,
    confirmDialog,
    appToast,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.employeeRow(ownEmployee.firstName);
    await employeeListPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(PIM_TEXTS.deleteDialogTitle);
    await expect(confirmDialog.text).toHaveText(PIM_TEXTS.deleteDialogText);

    await confirmDialog.confirmButton.click();
    await expect(appToast.successTitle).toHaveText(PIM_TEXTS.toastSuccess, {
      timeout: TIMEOUT.toast,
    });
    await expect(appToast.successMessage).toHaveText(PIM_TEXTS.toastDeleted);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });

    await page.reload();
    await employeeListPage.waitForRows();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });

    await page.goto(employeeProfilePath(ownEmployee.empNumber));
    await expect(employeeProfilePage.notFoundMessage).toHaveText(PIM_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.page,
    });
  });

  // TC-PIM-007: "No, Cancel" closes the dialog and deletes nothing, also after a reload.
  test('User cancels deleting an employee and it stays in the list', async ({
    page,
    ownEmployee,
    employeeListPage,
    confirmDialog,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.employeeRow(ownEmployee.firstName);
    await employeeListPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(PIM_TEXTS.deleteDialogTitle);

    await confirmDialog.cancelButton.click();
    await expect(confirmDialog.dialog).toHaveCount(0);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound);

    await page.reload();
    await employeeListPage.waitForRows();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(PIM_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
  });
});

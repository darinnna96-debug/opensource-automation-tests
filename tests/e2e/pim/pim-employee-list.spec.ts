// Employee List: search, hints, paging, ticking and deleting (TC-PIM-002 to 004, 006, 007, 024, 026 to 028).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { APP_TEXTS } from '@ui/helpers/app-texts';
import { employeeProfilePath } from '@ui/helpers/app-paths';
import { uniqueName } from '@ui/helpers/test-data';

test.describe('Employee List', { tag: '@standard' }, () => {
  // Up to 4 slow page loads per test (list, search, reload, profile); ownEmployee has its own time.
  test.describe.configure({ timeout: TIMEOUT.slowTest });

  // TC-PIM-002: the name search is a partial match; cells are read from the one row found.
  test('User finds an employee by part of their name', async ({
    ownEmployee,
    employeeListPage,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(ownEmployee.firstName.slice(0, -3));
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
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
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.rows.first();
    await expect(employeeListPage.idCell(row)).toHaveText(ownEmployee.employeeId);
    await expect(employeeListPage.nameCell(row)).toHaveText(ownEmployee.firstName);

    await employeeListPage.searchByEmployeeId(ownEmployee.employeeId.slice(0, -1));
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
  });

  // TC-PIM-004: a unique QA- name matches nobody.
  test('User sees "No Records Found" when no employee matches the search', async ({
    employeeListPage,
    appToast,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(uniqueName());

    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
    await expect(appToast.infoTitle).toHaveText(APP_TEXTS.toastInfo);
    await expect(appToast.infoMessage).toHaveText(APP_TEXTS.noRecordsFound);
    await expect(employeeListPage.rows).toHaveCount(0);
  });

  // TC-PIM-024: the only hint is the own employee.
  test('User picks an employee from the name hints and finds only that employee', async ({
    ownEmployee,
    employeeListPage,
  }) => {
    const fullName = `${ownEmployee.firstName} ${ownEmployee.lastName}`;
    await employeeListPage.open();

    await employeeListPage.typeNameForHints(ownEmployee.firstName);
    // One hint, after "Searching....": toHaveText with a list also checks the number of hints.
    await expect(employeeListPage.nameHints).toHaveText([fullName], { timeout: TIMEOUT.response });

    await employeeListPage.nameHints.first().click();
    // With no middle name the app puts two spaces between the names.
    await expect(employeeListPage.nameFilter).toHaveValue(
      new RegExp(`^${ownEmployee.firstName}\\s+${ownEmployee.lastName}$`),
    );

    await employeeListPage.searchButton.click();
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
  });

  // TC-PIM-027: the total is shared demo data: only its form is checked.
  test('User resets the Employee List filters', async ({ employeeListPage }) => {
    await employeeListPage.open();
    // An Id no employee has, so the list is empty before Reset.
    await employeeListPage.searchByEmployeeId('QAZZ0000');
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });

    await employeeListPage.resetButton.click();
    await expect(employeeListPage.employeeIdFilter).toHaveValue('');
    await expect(employeeListPage.recordCount).toHaveText(/^\s*\(\d+\) Records Found\s*$/, {
      timeout: TIMEOUT.response,
    });
    await expect(employeeListPage.rows.first()).toBeVisible();
  });

  // TC-PIM-026: the demo always has more than 50 employees (seen 198-384), so there is a page 2.
  test('User goes to the second page of the Employee List', async ({ employeeListPage }) => {
    const selected = /oxd-pagination-page-item--page-selected/;
    const firstPage = employeeListPage.pageButtons.nth(0);
    const secondPage = employeeListPage.pageButtons.nth(1);
    await employeeListPage.open();
    await expect(firstPage).toHaveClass(selected);

    await secondPage.click();
    await expect(secondPage).toHaveClass(selected, { timeout: TIMEOUT.response });
    await expect(firstPage).not.toHaveClass(selected);
  });

  // TC-PIM-028: ticking only selects; Delete Selected is never clicked.
  test('User ticks an employee row and sees the selection', async ({
    ownEmployee,
    employeeListPage,
  }) => {
    await employeeListPage.open();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const checkbox = employeeListPage.rowCheckbox(
      employeeListPage.employeeRow(ownEmployee.firstName),
    );
    await checkbox.click();
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordSelected);
    await expect(employeeListPage.deleteSelectedButton).toHaveText(APP_TEXTS.deleteSelected);

    await checkbox.click();
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound);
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
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.employeeRow(ownEmployee.firstName);
    await employeeListPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(APP_TEXTS.deleteDialogTitle);
    await expect(confirmDialog.text).toHaveText(APP_TEXTS.deleteDialogText);

    await confirmDialog.confirmButton.click();
    await expect(appToast.successTitle).toHaveText(APP_TEXTS.toastSuccess, {
      timeout: TIMEOUT.toast,
    });
    await expect(appToast.successMessage).toHaveText(APP_TEXTS.toastDeleted);
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });

    await page.reload();
    await employeeListPage.waitForRows();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });

    await page.goto(employeeProfilePath(ownEmployee.empNumber));
    await expect(employeeProfilePage.notFoundMessage).toHaveText(APP_TEXTS.noRecordsFound, {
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
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = employeeListPage.employeeRow(ownEmployee.firstName);
    await employeeListPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(APP_TEXTS.deleteDialogTitle);

    await confirmDialog.cancelButton.click();
    await expect(confirmDialog.dialog).toHaveCount(0);
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound);

    await page.reload();
    await employeeListPage.waitForRows();
    await employeeListPage.searchByName(ownEmployee.firstName);
    await expect(employeeListPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
  });
});

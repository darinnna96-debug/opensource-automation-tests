// System Users: add, delete and disable the test's own user; the own login cannot be deleted (TC-ADM-001 to 005).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { ADMIN_TEXTS } from '@ui/helpers/admin-texts';
import { APP_TEXTS } from '@ui/helpers/app-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { testPassword } from '@ui/helpers/test-data';
import { STATUS_OPTION } from '@ui/pages/user-form-page';

test.describe('System Users', { tag: '@standard' }, () => {
  // Up to 4 slow page loads per test (form, list, search, reload); the own data fixtures have their own time.
  test.describe.configure({ timeout: TIMEOUT.slowTest });

  // TC-ADM-001: the test adds the user itself (ownUsername deletes it); the list shows "<first> <last>".
  test('Admin adds a system user for an employee and finds it in the list', async ({
    page,
    ownEmployee,
    ownUsername,
    addUserPage,
    systemUsersPage,
  }) => {
    await addUserPage.open();
    await expect(addUserPage.title).toHaveText(ADMIN_TEXTS.addUserTitle);

    await addUserPage.addEssUser({
      employeeFirstName: ownEmployee.firstName,
      username: ownUsername,
      password: testPassword(),
    });
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.systemUsers), { timeout: TIMEOUT.page });

    await systemUsersPage.waitForRows();
    await systemUsersPage.searchByUsername(ownUsername);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
    const row = systemUsersPage.userRow(ownUsername);
    await expect(systemUsersPage.roleCell(row)).toHaveText(ADMIN_TEXTS.roleEss);
    await expect(systemUsersPage.employeeNameCell(row)).toHaveText(
      `${ownEmployee.firstName} ${ownEmployee.lastName}`,
    );
    await expect(systemUsersPage.statusCell(row)).toHaveText(ADMIN_TEXTS.statusEnabled);
  });

  // TC-ADM-002: a deleted user is gone from the search, also after a reload.
  test('Admin deletes a system user and it is gone from the list', async ({
    page,
    ownSystemUser,
    systemUsersPage,
    confirmDialog,
    appToast,
  }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = systemUsersPage.userRow(ownSystemUser.username);
    await systemUsersPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(APP_TEXTS.deleteDialogTitle);
    await expect(confirmDialog.text).toHaveText(APP_TEXTS.deleteDialogText);

    await confirmDialog.confirmButton.click();
    await expect(appToast.successTitle).toHaveText(APP_TEXTS.toastSuccess, {
      timeout: TIMEOUT.toast,
    });
    await expect(appToast.successMessage).toHaveText(APP_TEXTS.toastDeleted);

    await page.reload();
    await systemUsersPage.waitForRows();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
  });

  // TC-ADM-003: "No, Cancel" closes the dialog and deletes nothing, also after a reload.
  test('Admin cancels deleting a system user and it stays in the list', async ({
    page,
    ownSystemUser,
    systemUsersPage,
    confirmDialog,
  }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = systemUsersPage.userRow(ownSystemUser.username);
    await systemUsersPage.deleteButton(row).click();
    await expect(confirmDialog.title).toHaveText(APP_TEXTS.deleteDialogTitle);
    await confirmDialog.cancelButton.click();
    await expect(confirmDialog.dialog).toHaveCount(0);

    await page.reload();
    await systemUsersPage.waitForRows();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
  });

  // TC-ADM-004: only the test's own user, never "Admin" (the shared login).
  test('Admin disables a system user and the list shows it as disabled', async ({
    page,
    ownSystemUser,
    systemUsersPage,
    editUserPage,
    appToast,
  }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = systemUsersPage.userRow(ownSystemUser.username);
    await systemUsersPage.editButton(row).click();
    await expect(editUserPage.title).toHaveText(ADMIN_TEXTS.editUserTitle, {
      timeout: TIMEOUT.page,
    });
    // The form is filled after the page loads.
    await expect(editUserPage.usernameInput).toHaveValue(ownSystemUser.username, {
      timeout: TIMEOUT.response,
    });
    await expect(editUserPage.statusSelect).toHaveText(ADMIN_TEXTS.statusEnabled);

    await editUserPage.pickStatus(STATUS_OPTION.disabled);
    await editUserPage.saveButton.click();
    await expect(appToast.successTitle).toHaveText(APP_TEXTS.toastSuccess, {
      timeout: TIMEOUT.toast,
    });
    await expect(appToast.successMessage).toHaveText(APP_TEXTS.toastUpdated);

    // Save goes back to the list by itself (a fresh load): wait for it instead of opening the list too.
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.systemUsers), { timeout: TIMEOUT.page });
    await systemUsersPage.waitForRows();
    await systemUsersPage.searchByUsername(ownSystemUser.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
    await expect(systemUsersPage.statusCell(row)).toHaveText(ADMIN_TEXTS.statusDisabled);
  });
});

test.describe('Own system user', { tag: '@critical' }, () => {
  // The System Users list is slow to load on the demo.
  test.describe.configure({ timeout: TIMEOUT.test });

  // TC-ADM-005: the logged-in user is the shared demo login; the test only clicks Delete and expects the refusal.
  test('Admin cannot delete their own system user', async ({
    systemUsersPage,
    confirmDialog,
    appToast,
  }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(env.username);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    const row = systemUsersPage.userRow(env.username);
    await systemUsersPage.deleteButton(row).click();
    await expect(appToast.errorTitle).toHaveText(APP_TEXTS.toastError, { timeout: TIMEOUT.toast });
    await expect(appToast.errorMessage).toHaveText(ADMIN_TEXTS.cannotBeDeleted);
    await expect(confirmDialog.dialog).toHaveCount(0);
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound);
  });
});

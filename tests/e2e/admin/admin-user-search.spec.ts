// System Users search and filters; never asserts totals (shared demo list) (TC-ADM-006, 008, 010).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { ADMIN_TEXTS } from '@ui/helpers/admin-texts';
import { APP_TEXTS } from '@ui/helpers/app-texts';
import { uniqueName } from '@ui/helpers/test-data';
import { ROLE_OPTION } from '@ui/pages/user-form-page';

test.describe('System Users search', { tag: '@standard' }, () => {
  // The System Users list is slow to load on the demo; ownSystemUser has its own time.
  test.describe.configure({ timeout: TIMEOUT.test });

  // TC-ADM-006: searched in lower case, shown as saved ("QA-...").
  test('Admin finds a system user by the username in other letter case', async ({
    ownSystemUser,
    systemUsersPage,
  }) => {
    await systemUsersPage.open();
    await systemUsersPage.searchByUsername(ownSystemUser.username.toLowerCase());
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });

    await expect(systemUsersPage.usernameCell(systemUsersPage.rows.first())).toHaveText(
      ownSystemUser.username,
    );
  });

  // TC-ADM-008: other demo users add users, so only the form of the count is checked, and every row's role.
  test('Admin filters the list by the Admin role', async ({ systemUsersPage }) => {
    await systemUsersPage.open();
    // A username nobody has first, so the count changes when the role search answers.
    await systemUsersPage.searchByUsername(uniqueName());
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.noRecordsFound, {
      timeout: TIMEOUT.response,
    });
    await systemUsersPage.usernameFilter.fill('');

    await systemUsersPage.searchByRole(ROLE_OPTION.admin);
    await expect(systemUsersPage.recordCount).toHaveText(/^\s*\(\d+\) Records? Found\s*$/, {
      timeout: TIMEOUT.response,
    });
    const rowsShown = await systemUsersPage.rows.count();
    // Every row shown has the role Admin (a list also checks the number of rows).
    await expect(systemUsersPage.roleCells()).toHaveText(
      Array<string>(rowsShown).fill(ADMIN_TEXTS.roleAdmin),
    );
  });

  // TC-ADM-010: the only hint is the own employee (no middle name, so two spaces between the names).
  test('Admin finds the system users of a picked employee', async ({
    ownSystemUser,
    systemUsersPage,
  }) => {
    const { employee } = ownSystemUser;
    await systemUsersPage.open();

    await systemUsersPage.typeEmployeeNameForHints(employee.firstName);
    // One hint, after "Searching....": toHaveText with a list also checks the number of hints.
    await expect(systemUsersPage.nameHints).toHaveText(
      [new RegExp(`^${employee.firstName}\\s+${employee.lastName}$`)],
      { timeout: TIMEOUT.response },
    );

    await systemUsersPage.nameHints.first().click();
    await systemUsersPage.searchButton.click();
    await expect(systemUsersPage.recordCount).toHaveText(APP_TEXTS.oneRecordFound, {
      timeout: TIMEOUT.response,
    });
    await expect(systemUsersPage.usernameCell(systemUsersPage.rows.first())).toHaveText(
      ownSystemUser.username,
    );
  });
});

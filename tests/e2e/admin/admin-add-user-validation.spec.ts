// Add User field checks; nothing is saved (TC-ADM-014, 015, 017, 018).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { ADMIN_TEXTS } from '@ui/helpers/admin-texts';
import { APP_TEXTS } from '@ui/helpers/app-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { uniqueName } from '@ui/helpers/test-data';

test.describe('Add User field checks', { tag: '@standard' }, () => {
  // The Add User page is slow to load on the demo.
  test.describe.configure({ timeout: TIMEOUT.test });
  // Username is checked on the server after each change.
  const serverAnswer = { timeout: TIMEOUT.response };

  // TC-ADM-014: Confirm Password's message is not checked (Q-3).
  test('Admin cannot add a system user with an empty form', async ({ page, addUserPage }) => {
    await addUserPage.open();
    await addUserPage.saveButton.click();

    const required = ADMIN_TEXTS.required;
    await expect(addUserPage.messageUnder(addUserPage.roleSelect)).toHaveText(
      required,
      serverAnswer,
    );
    await expect(addUserPage.messageUnder(addUserPage.employeeNameInput)).toHaveText(required);
    await expect(addUserPage.messageUnder(addUserPage.statusSelect)).toHaveText(required);
    await expect(addUserPage.messageUnder(addUserPage.usernameInput)).toHaveText(required);
    await expect(addUserPage.messageUnder(addUserPage.passwordInput)).toHaveText(required);
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.addUser));
  });

  // TC-ADM-015: 4, 5, 40, 41 characters on one form.
  test('Admin cannot add a system user with a username shorter than 5 or longer than 40 characters', async ({
    addUserPage,
  }) => {
    const usernameMessage = addUserPage.messageUnder(addUserPage.usernameInput);
    await addUserPage.open();

    await addUserPage.usernameInput.fill('QA-a');
    await expect(usernameMessage).toHaveText(ADMIN_TEXTS.usernameTooShort, serverAnswer);
    await addUserPage.usernameInput.fill('QA-ab');
    await expect(usernameMessage).toHaveCount(0, serverAnswer);
    await addUserPage.usernameInput.fill(`QA-${'a'.repeat(37)}`);
    await expect(usernameMessage).toHaveCount(0, serverAnswer);
    await addUserPage.usernameInput.fill(`QA-${'a'.repeat(38)}`);
    await expect(usernameMessage).toHaveText(ADMIN_TEXTS.usernameTooLong, serverAnswer);
  });

  // TC-ADM-017: the main test user's username, which always exists. A fresh form per value: on one form the
  // message of the value before would already be there.
  test('Admin cannot add a system user with a taken username in any letter case', async ({
    addUserPage,
  }) => {
    // Three slow page loads.
    test.setTimeout(TIMEOUT.slowTest);
    const usernameMessage = addUserPage.messageUnder(addUserPage.usernameInput);

    for (const username of [env.username, env.username.toLowerCase(), ` ${env.username} `]) {
      await addUserPage.open();
      await addUserPage.usernameInput.fill(username);
      await expect(usernameMessage, `username "${username}"`).toHaveText(
        ADMIN_TEXTS.usernameExists,
        serverAnswer,
      );
    }
  });

  // TC-ADM-018: a unique QA- name matches no employee.
  test('Admin cannot add a system user for an employee name that is not picked from the hints', async ({
    addUserPage,
  }) => {
    await addUserPage.open();

    await addUserPage.employeeNameInput.pressSequentially(uniqueName());
    // "Searching...." first, then the one "No Records Found" hint.
    await expect(addUserPage.nameHints).toHaveText([APP_TEXTS.noRecordsFound], serverAnswer);
    await addUserPage.usernameInput.click();
    await expect(addUserPage.messageUnder(addUserPage.employeeNameInput)).toHaveText(
      ADMIN_TEXTS.invalid,
    );
  });
});

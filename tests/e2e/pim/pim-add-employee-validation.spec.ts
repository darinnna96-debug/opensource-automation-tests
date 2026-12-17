// Area: PIM - Add Employee, field checks (nothing is saved: a required field stays empty or a value is refused).
// Basis: explorations/pim.md (2026-12-17, session log #19-#27), test-cases/pim.md.
// Cases: TC-PIM-008, TC-PIM-009, TC-PIM-010, TC-PIM-011, TC-PIM-012, TC-PIM-014, TC-PIM-015, TC-PIM-016,
// TC-PIM-017, TC-PIM-018, TC-PIM-019.
// Data: made-up values, never saved; TC-PIM-012 uses the test's own employee (ownEmployee fixture); TC-PIM-016
// the main test account's username. Field messages appear about 1 s after a change, and after Save only once the
// server has checked the Employee Id (seen 1.5-2.6 s): every check waits for the message, and a "no message"
// check comes after a refused value, so the message has to go away.
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { env } from '@config/env';
import { PIM_TEXTS } from '@ui/helpers/pim-texts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';

test.describe('Add Employee field checks', { tag: '@standard' }, () => {
  // The Add Employee page is slow to load on the demo.
  test.describe.configure({ timeout: TIMEOUT.test });

  // TC-PIM-008
  test('User cannot add an employee without a first and last name', async ({
    page,
    addEmployeePage,
  }) => {
    await addEmployeePage.open();
    await addEmployeePage.saveButton.click();

    // Save first checks the Employee Id on the server, then shows the messages: allow for the answer.
    await expect(addEmployeePage.messageUnder(addEmployeePage.firstNameInput)).toHaveText(
      PIM_TEXTS.required,
      { timeout: TIMEOUT.response },
    );
    await expect(addEmployeePage.messageUnder(addEmployeePage.lastNameInput)).toHaveText(
      PIM_TEXTS.required,
    );
    await expect(addEmployeePage.firstNameInput).toHaveClass(/oxd-input--error/);
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.addEmployee));
  });

  // TC-PIM-009: names of only spaces count as empty.
  test('User cannot add an employee whose names are only spaces', async ({
    page,
    addEmployeePage,
  }) => {
    await addEmployeePage.open();
    await addEmployeePage.firstNameInput.fill('   ');
    await addEmployeePage.lastNameInput.fill('   ');
    await addEmployeePage.saveButton.click();

    // Save first checks the Employee Id on the server, then shows the messages: allow for the answer.
    await expect(addEmployeePage.messageUnder(addEmployeePage.firstNameInput)).toHaveText(
      PIM_TEXTS.required,
      { timeout: TIMEOUT.response },
    );
    await expect(addEmployeePage.messageUnder(addEmployeePage.lastNameInput)).toHaveText(
      PIM_TEXTS.required,
    );
    await expect(page).toHaveURL(urlEndingWith(APP_PATHS.addEmployee));
  });

  // TC-PIM-010: 31 characters first, then 30: the message must go away.
  test('User cannot add an employee with a name longer than 30 characters', async ({
    addEmployeePage,
  }) => {
    const name30 = `QA${'q'.repeat(28)}`;
    const name31 = `QA${'q'.repeat(29)}`;
    await addEmployeePage.open();

    await addEmployeePage.firstNameInput.fill(name31);
    await expect(addEmployeePage.messageUnder(addEmployeePage.firstNameInput)).toHaveText(
      PIM_TEXTS.nameTooLong,
    );
    await addEmployeePage.firstNameInput.fill(name30);
    await expect(addEmployeePage.messageUnder(addEmployeePage.firstNameInput)).toHaveCount(0);

    await addEmployeePage.middleNameInput.fill(name31);
    await expect(addEmployeePage.messageUnder(addEmployeePage.middleNameInput)).toHaveText(
      PIM_TEXTS.nameTooLong,
    );
    await addEmployeePage.lastNameInput.fill(name31);
    await expect(addEmployeePage.messageUnder(addEmployeePage.lastNameInput)).toHaveText(
      PIM_TEXTS.nameTooLong,
    );
  });

  // TC-PIM-011: 11 characters first, then 10: the message must go away.
  test('User cannot add an employee with an Employee Id longer than 10 characters', async ({
    addEmployeePage,
  }) => {
    const id10 = `QA${Date.now().toString().slice(-8)}`;
    const id11 = `${id10}9`;
    await addEmployeePage.open();

    await addEmployeePage.employeeIdInput.fill(id11);
    await expect(addEmployeePage.messageUnder(addEmployeePage.employeeIdInput)).toHaveText(
      PIM_TEXTS.employeeIdTooLong,
    );
    await addEmployeePage.employeeIdInput.fill(id10);
    await expect(addEmployeePage.messageUnder(addEmployeePage.employeeIdInput)).toHaveCount(0);
  });

  // TC-PIM-012: the test's own employee's Id, never another person's.
  test('User cannot add an employee with an Employee Id that already exists', async ({
    ownEmployee,
    addEmployeePage,
  }) => {
    await addEmployeePage.open();
    await addEmployeePage.employeeIdInput.fill(ownEmployee.employeeId);

    // The app checks the Id on the server: allow for the answer.
    await expect(addEmployeePage.messageUnder(addEmployeePage.employeeIdInput)).toHaveText(
      PIM_TEXTS.employeeIdExists,
      { timeout: TIMEOUT.response },
    );
  });

  // TC-PIM-014
  test('User must fill in a username and password when creating login details', async ({
    addEmployeePage,
  }) => {
    await addEmployeePage.open();
    await addEmployeePage.showLoginDetails();
    await expect(addEmployeePage.usernameInput).toBeVisible();
    await expect(addEmployeePage.passwordInput).toBeVisible();
    await expect(addEmployeePage.confirmPasswordInput).toBeVisible();
    await expect(addEmployeePage.enabledStatusRadio).toBeVisible();
    await expect(addEmployeePage.enabledStatusRadio).toBeChecked();

    await addEmployeePage.saveButton.click();
    // Save first checks the Employee Id on the server, then shows the messages: allow for the answer.
    await expect(addEmployeePage.messageUnder(addEmployeePage.usernameInput)).toHaveText(
      PIM_TEXTS.required,
      { timeout: TIMEOUT.response },
    );
    await expect(addEmployeePage.messageUnder(addEmployeePage.passwordInput)).toHaveText(
      PIM_TEXTS.required,
    );
    await expect(addEmployeePage.messageUnder(addEmployeePage.confirmPasswordInput)).toHaveText(
      PIM_TEXTS.passwordsDoNotMatch,
    );
  });
});

test.describe('Add Employee login details checks', { tag: '@standard' }, () => {
  test.describe.configure({ timeout: TIMEOUT.test });
  // Username and Password are checked on the server after each change (the username's unique check,
  // POST /auth/public/validation/password; seen up to 3.2 s): their messages wait for the answer.
  const serverAnswer = { timeout: TIMEOUT.response };

  // As TC-PIM-014 after Save: login details on, Save clicked with empty fields (the checks are active).
  test.beforeEach(async ({ addEmployeePage }) => {
    await addEmployeePage.open();
    await addEmployeePage.showLoginDetails();
    await addEmployeePage.saveButton.click();
    // Save first checks the Employee Id on the server, then shows the messages: allow for the answer.
    await expect(addEmployeePage.messageUnder(addEmployeePage.usernameInput)).toHaveText(
      PIM_TEXTS.required,
      { timeout: TIMEOUT.response },
    );
  });

  // TC-PIM-015
  test('User cannot use a username shorter than 5 or longer than 40 characters', async ({
    addEmployeePage,
  }) => {
    const usernameMessage = addEmployeePage.messageUnder(addEmployeePage.usernameInput);

    await addEmployeePage.usernameInput.pressSequentially('abcd');
    await expect(usernameMessage).toHaveText(PIM_TEXTS.usernameTooShort, serverAnswer);
    await addEmployeePage.usernameInput.fill(`QA${'u'.repeat(38)}`);
    await expect(usernameMessage).toHaveCount(0, serverAnswer);
    await addEmployeePage.usernameInput.fill(`QA${'u'.repeat(39)}`);
    await expect(usernameMessage).toHaveText(PIM_TEXTS.usernameTooLong, serverAnswer);
  });

  // TC-PIM-016
  test('User cannot use a username that already exists', async ({ addEmployeePage }) => {
    await addEmployeePage.usernameInput.fill(env.userEmail);

    await expect(addEmployeePage.messageUnder(addEmployeePage.usernameInput)).toHaveText(
      PIM_TEXTS.usernameExists,
      serverAnswer,
    );
  });

  // TC-PIM-017: 3, then 65, then 64 characters on one form: the last message must go away.
  test('User cannot set a password shorter than 7 or longer than 64 characters', async ({
    addEmployeePage,
  }) => {
    const passwordMessage = addEmployeePage.messageUnder(addEmployeePage.passwordInput);

    await addEmployeePage.passwordInput.fill('abc');
    await expect(passwordMessage).toHaveText(PIM_TEXTS.passwordTooShort, serverAnswer);
    await addEmployeePage.passwordInput.fill(`Qa1${'q'.repeat(62)}`);
    await expect(passwordMessage).toHaveText(PIM_TEXTS.passwordTooLong, serverAnswer);
    await addEmployeePage.passwordInput.fill(`Qa1${'q'.repeat(61)}`);
    await expect(passwordMessage).toHaveCount(0, serverAnswer);
  });

  // TC-PIM-018: long enough, but no number.
  test('User cannot set a password without a number', async ({ addEmployeePage }) => {
    await addEmployeePage.passwordInput.fill('abcdefgh');

    await expect(addEmployeePage.messageUnder(addEmployeePage.passwordInput)).toHaveText(
      PIM_TEXTS.passwordNeedsNumber,
      serverAnswer,
    );
  });

  // TC-PIM-019: equal passwords first, so the message (already there after the empty Save) has to go away and
  // come back.
  test('User sees an error when the two passwords do not match', async ({ addEmployeePage }) => {
    const confirmMessage = addEmployeePage.messageUnder(addEmployeePage.confirmPasswordInput);

    await addEmployeePage.passwordInput.fill('QAfake-1x');
    await addEmployeePage.confirmPasswordInput.fill('QAfake-1x');
    await expect(confirmMessage).toHaveCount(0);
    await addEmployeePage.confirmPasswordInput.fill('QAfake-1y');
    await expect(confirmMessage).toHaveText(PIM_TEXTS.passwordsDoNotMatch);
  });
});

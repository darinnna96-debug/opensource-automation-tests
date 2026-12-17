import { test as base } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { LoginPage } from '@ui/pages/login-page';
import { AppHeader } from '@ui/pages/components/app-header';
import { AppToast } from '@ui/pages/components/app-toast';
import { ConfirmDialog } from '@ui/pages/components/confirm-dialog';
import { ResetPasswordPage } from '@ui/pages/reset-password-page';
import { AddEmployeePage } from '@ui/pages/add-employee-page';
import { EmployeeListPage } from '@ui/pages/employee-list-page';
import { EmployeeProfilePage } from '@ui/pages/employee-profile-page';
import { APP_PATHS, employeeProfileUrl } from '@ui/helpers/app-paths';
import { deleteQaEmployees } from '@ui/helpers/pim-api';
import { QA_EMPLOYEE_LAST_NAME, uniqueEmployeeId, uniqueName } from '@ui/helpers/test-data';

// An employee the test created itself (PIM): find it by firstName, open it by empNumber.
export type OwnEmployee = {
  firstName: string;
  lastName: string;
  employeeId: string;
  empNumber: number;
};

// Page objects and shared setup for the UI tests: import { test, expect } from '@ui/fixtures/ui-fixtures'.
// A fixture prepares before the test and cleans up after it, even when the test fails. Add one only when
// several specs need the same setup.
type UiFixtures = {
  loginPage: LoginPage;
  appHeader: AppHeader;
  appToast: AppToast;
  confirmDialog: ConfirmDialog;
  resetPasswordPage: ResetPasswordPage;
  addEmployeePage: AddEmployeePage;
  employeeListPage: EmployeeListPage;
  employeeProfilePage: EmployeeProfilePage;
  employeeFirstName: string;
  ownEmployee: OwnEmployee;
};

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  appHeader: async ({ page }, use) => {
    await use(new AppHeader(page));
  },
  appToast: async ({ page }, use) => {
    await use(new AppToast(page));
  },
  confirmDialog: async ({ page }, use) => {
    await use(new ConfirmDialog(page));
  },
  resetPasswordPage: async ({ page }, use) => {
    await use(new ResetPasswordPage(page));
  },
  addEmployeePage: async ({ page }, use) => {
    await use(new AddEmployeePage(page));
  },
  employeeListPage: async ({ page }, use) => {
    await use(new EmployeeListPage(page));
  },
  employeeProfilePage: async ({ page }, use) => {
    await use(new EmployeeProfilePage(page));
  },
  // A unique first name (uniqueName()) for an employee the test adds itself. Every employee with this first name
  // is deleted after the test through the app's API: a teardown gets its own time, also when the test timed out.
  employeeFirstName: async ({ page }, use) => {
    const firstName = uniqueName();
    await use(firstName);
    await deleteQaEmployees(page.request, firstName);
  },
  // A new employee (employeeFirstName, last name "QA-Employee", own Employee Id), added through Add Employee
  // with the saved session; deleted by employeeFirstName. Own timeout, so adding it does not use the test's time.
  ownEmployee: [
    async ({ page, addEmployeePage, employeeFirstName }, use) => {
      const employeeId = uniqueEmployeeId();
      await addEmployeePage.open();
      // The server's answer to Save, watched from before the click. Caught here: it is awaited only on failure.
      const saveAnswer = page
        .waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            new URL(response.url()).pathname === APP_PATHS.employeesApi,
          { timeout: 2 * TIMEOUT.page },
        )
        .catch(() => null);
      await addEmployeePage.addEmployee(employeeFirstName, QA_EMPLOYEE_LAST_NAME, employeeId);
      // Save goes to the profile URL, or stays with a message under a field. Only the save matters: do not wait
      // for the profile page to be drawn (slow on the demo, and the tests open other pages).
      const outcome = await Promise.race(
        [
          page
            .waitForURL(employeeProfileUrl, { waitUntil: 'commit', timeout: TIMEOUT.page })
            .then(() => 'saved' as const),
          addEmployeePage.fieldMessages
            .first()
            .waitFor({ timeout: TIMEOUT.page })
            .then(() => 'refused' as const),
        ].map((wait) => wait.catch(() => 'no answer' as const)),
      );
      if (outcome === 'refused') {
        const messages = await addEmployeePage.fieldMessages.allTextContents();
        throw new Error(`Add Employee was not saved: ${messages.join('; ')}`);
      }
      if (outcome === 'no answer') {
        // A slow save can still finish on the server: wait for its answer, so the employeeFirstName teardown
        // finds an employee whose save finished late.
        const answer = await saveAnswer;
        throw new Error(
          `Add Employee: no profile URL and no field message after Save (save answer: ${answer?.status() ?? 'none'})`,
        );
      }
      const empNumber = Number(employeeProfileUrl.exec(page.url())?.[1]);
      await use({
        firstName: employeeFirstName,
        lastName: QA_EMPLOYEE_LAST_NAME,
        employeeId,
        empNumber,
      });
    },
    // Open (30 s), the save (30 s), and on failure up to 30 s more for the save's answer.
    { timeout: TIMEOUT.slowTest },
  ],
});

export { expect } from '@playwright/test';

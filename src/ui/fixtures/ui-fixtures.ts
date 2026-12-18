import { test as base, type Locator, type Page, type Request } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { LoginPage } from '@ui/pages/login-page';
import { AppHeader } from '@ui/pages/components/app-header';
import { AppToast } from '@ui/pages/components/app-toast';
import { ConfirmDialog } from '@ui/pages/components/confirm-dialog';
import { ResetPasswordPage } from '@ui/pages/reset-password-page';
import { AddEmployeePage } from '@ui/pages/add-employee-page';
import { EmployeeListPage } from '@ui/pages/employee-list-page';
import { EmployeeProfilePage } from '@ui/pages/employee-profile-page';
import { SystemUsersPage } from '@ui/pages/system-users-page';
import { AddUserPage } from '@ui/pages/add-user-page';
import { EditUserPage } from '@ui/pages/edit-user-page';
import { APP_PATHS, employeeProfileUrl, urlEndingWith } from '@ui/helpers/app-paths';
import { deleteQaEmployees } from '@ui/helpers/pim-api';
import { deleteQaUsers } from '@ui/helpers/admin-api';
import {
  QA_EMPLOYEE_LAST_NAME,
  testPassword,
  uniqueEmployeeId,
  uniqueName,
} from '@ui/helpers/test-data';

// An employee the test created itself (PIM): find it by firstName, open it by empNumber.
export type OwnEmployee = {
  firstName: string;
  lastName: string;
  employeeId: string;
  empNumber: number;
};

// A system user the test created itself (Admin): an ESS user, Enabled, for the test's own employee.
export type OwnSystemUser = {
  username: string;
  employee: OwnEmployee;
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
  systemUsersPage: SystemUsersPage;
  addUserPage: AddUserPage;
  editUserPage: EditUserPage;
  ownUsername: string;
  ownSystemUser: OwnSystemUser;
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
      await saveForm(
        page,
        {
          name: 'Add Employee',
          apiPath: APP_PATHS.employeesApi,
          savedUrl: employeeProfileUrl,
          fieldMessages: addEmployeePage.fieldMessages,
        },
        () =>
          addEmployeePage.addEmployee({
            firstName: employeeFirstName,
            lastName: QA_EMPLOYEE_LAST_NAME,
            employeeId,
          }),
      );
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
  systemUsersPage: async ({ page }, use) => {
    await use(new SystemUsersPage(page));
  },
  addUserPage: async ({ page }, use) => {
    await use(new AddUserPage(page));
  },
  editUserPage: async ({ page }, use) => {
    await use(new EditUserPage(page));
  },
  // A unique username (uniqueName()) for a system user the test adds itself. Every user with this username is
  // deleted after the test through the app's API. Depends on employeeFirstName, so the user (which belongs to the
  // employee) is always deleted before the employee.
  ownUsername: async ({ page, employeeFirstName: _employeeFirstName }, use) => {
    const username = uniqueName();
    // Every user save the page sends (the test's own Save too): a slow one may still add the user after the test.
    const isUserSave = (request: Request) => isPostTo(request, APP_PATHS.usersApi);
    const saves: Request[] = [];
    const watchSave = (request: Request) => {
      if (isUserSave(request)) saves.push(request);
    };
    page.on('request', watchSave);
    await use(username);
    // A save the page has not sent yet (it checks the username first) is blocked; one already sent is waited for.
    await page
      .route(
        (url) => url.pathname === APP_PATHS.usersApi,
        (route) => (isUserSave(route.request()) ? route.abort() : route.fallback()),
      )
      .catch(() => undefined);
    page.off('request', watchSave);
    await waitForAnswers(saves, TIMEOUT.page);
    await deleteQaUsers(page.request, username);
  },
  // A new ESS user (ownUsername, Enabled) for the test's own employee, added through Add User with the saved
  // session; deleted by ownUsername, its employee by employeeFirstName. Own timeout, like ownEmployee.
  ownSystemUser: [
    async ({ page, addUserPage, ownEmployee, ownUsername }, use) => {
      await addUserPage.open();
      await saveForm(
        page,
        {
          name: 'Add User',
          apiPath: APP_PATHS.usersApi,
          savedUrl: urlEndingWith(APP_PATHS.systemUsers),
          fieldMessages: addUserPage.fieldMessages,
        },
        () =>
          addUserPage.addEssUser({
            employeeFirstName: ownEmployee.firstName,
            username: ownUsername,
            password: testPassword(),
          }),
      );
      await use({ username: ownUsername, employee: ownEmployee });
    },
    // Open (30 s), the hints and the save (30 s), and on failure up to 30 s more for the save's answer.
    { timeout: TIMEOUT.slowTest },
  ],
});

// A form the fixtures fill and save: its name (for errors), the API its Save posts to, the URL it goes to when
// saved, and the messages under its fields.
type SaveForm = { name: string; apiPath: string; savedUrl: RegExp; fieldMessages: Locator };

// Runs the form's save and waits until it goes to savedUrl or shows a message under a field; throws otherwise.
async function saveForm(page: Page, form: SaveForm, save: () => Promise<void>): Promise<void> {
  // The server's answer to Save, watched from before the click. Caught here: it is awaited only on failure.
  const saveAnswer = page
    .waitForResponse((response) => isPostTo(response.request(), form.apiPath), {
      timeout: 2 * TIMEOUT.page,
    })
    .catch(() => null);
  await save();
  // Only the save matters: wait for the URL, not for the next page to be drawn (slow on the demo).
  const outcome = await Promise.race(
    [
      page
        .waitForURL(form.savedUrl, { waitUntil: 'commit', timeout: TIMEOUT.page })
        .then(() => 'saved' as const),
      form.fieldMessages
        .first()
        .waitFor({ timeout: TIMEOUT.page })
        .then(() => 'refused' as const),
    ].map((wait) => wait.catch(() => 'no answer' as const)),
  );
  if (outcome === 'refused') {
    const messages = await form.fieldMessages.allTextContents();
    throw new Error(`${form.name} was not saved: ${messages.join('; ')}`);
  }
  if (outcome === 'no answer') {
    // A slow save can still finish: wait for it, so the clean-up finds what it added.
    const answer = await saveAnswer;
    throw new Error(
      `${form.name}: no new URL and no field message after Save (save answer: ${answer?.status() ?? 'none'})`,
    );
  }
}

// True for a POST to this app path (a form's save).
function isPostTo(request: Request, path: string): boolean {
  return request.method() === 'POST' && new URL(request.url()).pathname === path;
}

// Waits until every request has its answer (or failed), at most timeoutMs: answered ones return at once.
async function waitForAnswers(requests: Request[], timeoutMs: number): Promise<void> {
  if (requests.length === 0) return;
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, timeoutMs);
  });
  const answers = Promise.all(requests.map((request) => request.response().catch(() => null)));
  await Promise.race([answers, limit]);
  clearTimeout(timer);
}

export { expect } from '@playwright/test';

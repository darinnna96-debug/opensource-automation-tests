// Area: login - opening app pages with and without a session.
// Basis: explorations/login.md (2026-12-17, session log #11, #20), explorations/pim.md (#38), test-cases/login.md,
// test-cases/pim.md.
// Cases: TC-LOG-016, TC-PIM-020, TC-LOG-017 (logged out), TC-LOG-015 (saved session).
// Data: none (nothing is created).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS, employeeProfilePath, urlEndingWith } from '@ui/helpers/app-paths';
import { LOGGED_OUT } from '@ui/helpers/session';

const loginUrl = urlEndingWith(env.loginPath);
const dashboardUrl = urlEndingWith(APP_PATHS.dashboard);

// Protected pages seen redirecting to the login page (one test each); the PIM pages are TC-PIM-020.
const protectedPages = [
  { name: 'Dashboard', path: APP_PATHS.dashboard },
  { name: 'Employee List', path: APP_PATHS.employeeList },
  { name: 'System Users', path: APP_PATHS.systemUsers },
  { name: 'My Info', path: APP_PATHS.myInfo },
  { name: 'Add Employee', path: APP_PATHS.addEmployee },
  // Any number: the redirect comes before the employee is looked up.
  { name: 'employee profile', path: employeeProfilePath(1) },
  { name: 'Employee Reports', path: APP_PATHS.employeeReports },
];

// The site's own addresses (one test each).
const siteAddresses = ['/', '/web/index.php'];

test.describe('Access without a session', { tag: '@critical' }, () => {
  test.use({ storageState: LOGGED_OUT });
  // Two slow-page waits must fit in the test's time, so a slow demo fails on the wait that timed out.
  test.describe.configure({ timeout: TIMEOUT.test });

  for (const { name, path } of protectedPages) {
    // TC-LOG-016, TC-PIM-020: a logged-out user never sees a protected page.
    test(`Logged-out user who opens the ${name} page is taken to the login page`, async ({
      page,
      loginPage,
      appHeader,
    }) => {
      await page.goto(path);

      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      // The form renders after the page load event: wait for the field itself.
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
      await expect(appHeader.topBar).toHaveCount(0);
    });
  }

  for (const address of siteAddresses) {
    // TC-LOG-017
    test(`Logged-out user who opens the site address ${address} sees the login page`, async ({
      page,
      loginPage,
    }) => {
      await page.goto(address);

      await expect(page).toHaveURL(loginUrl, { timeout: TIMEOUT.page });
      await expect(loginPage.usernameInput).toBeVisible({ timeout: TIMEOUT.page });
    });
  }
});

test.describe('Access with a session', { tag: '@critical' }, () => {
  // Uses the saved session of the setup project (read only: nothing here logs out).
  test.describe.configure({ timeout: TIMEOUT.test });

  // TC-LOG-015
  test('Logged-in user who opens the login page is taken to the dashboard', async ({
    page,
    loginPage,
    appHeader,
  }) => {
    await page.goto(env.loginPath);

    await expect(page).toHaveURL(dashboardUrl, { timeout: TIMEOUT.page });
    await expect(appHeader.userMenu).toBeVisible({ timeout: TIMEOUT.page });
    await expect(loginPage.passwordInput).toHaveCount(0);

    await page.goto('/');
    await expect(page).toHaveURL(dashboardUrl, { timeout: TIMEOUT.page });
  });
});

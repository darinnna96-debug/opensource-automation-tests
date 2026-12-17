import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@ui/fixtures/ui-fixtures';
import { env, hasCredentials } from '@config/env';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS, urlEndingWith } from '@ui/helpers/app-paths';
import { LOGGED_OUT } from '@ui/helpers/session';

const authFile = 'playwright/.auth/user.json';

// Logs in through the form once and saves the session for the e2e-* projects to reuse.
// Without credentials it saves an empty (logged-out) session, so logged-out tests still run.
setup('User logs in through the form before the UI tests', async ({ page, loginPage, appHeader }) => {
  // Three slow-page waits must fit in the test's time, so a slow demo fails on the slow step, not the test timeout.
  setup.setTimeout(TIMEOUT.test);

  if (!hasCredentials) {
    fs.mkdirSync(path.dirname(authFile), { recursive: true });
    fs.writeFileSync(authFile, JSON.stringify(LOGGED_OUT));
    setup.skip(true, 'TEST_USER_EMAIL/PASSWORD not set: saved a logged-out session');
  }

  await loginPage.open();
  await loginPage.login(env.username, env.password);
  // Logged in: the app lands on the dashboard and shows the user menu (explorations/login.md). The public demo
  // can be slow, so both wait up to TIMEOUT.page.
  await page.waitForURL(urlEndingWith(APP_PATHS.dashboard), { timeout: TIMEOUT.page });
  await expect(appHeader.userMenu).toBeVisible({ timeout: TIMEOUT.page });

  await page.context().storageState({ path: authFile });
});

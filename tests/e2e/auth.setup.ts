import fs from 'node:fs';
import path from 'node:path';
import { test as setup } from '@ui/fixtures/ui-fixtures';
import { env } from '@config/env';

const authFile = 'playwright/.auth/user.json';

// Logs in through the form once and saves the session for the e2e-* projects to reuse.
// Without credentials it saves an empty (logged-out) session, so logged-out tests still run.
setup('User logs in through the form before the UI tests', async ({ page, loginPage }) => {
  if (!env.userEmail || !env.userPassword) {
    fs.mkdirSync(path.dirname(authFile), { recursive: true });
    fs.writeFileSync(authFile, JSON.stringify({ cookies: [], origins: [] }));
    setup.skip(true, 'TEST_USER_EMAIL/PASSWORD not set: saved a logged-out session');
  }

  await loginPage.open();
  await loginPage.login(env.userEmail, env.userPassword);
  // STARTER: replace with the app's real "logged in" signal (the URL after login or an element only a
  // logged-in user sees), found by /explore-feature login.
  await page.waitForURL((url) => !url.pathname.startsWith(env.loginPath));

  await page.context().storageState({ path: authFile });
});

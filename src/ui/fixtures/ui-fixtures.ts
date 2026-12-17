import { test as base } from '@playwright/test';
import { LoginPage } from '@ui/pages/login-page';

// Page objects and shared setup for the UI tests: import { test, expect } from '@ui/fixtures/ui-fixtures'.
// A fixture prepares before the test and cleans up after it, even when the test fails. Add one only when
// several specs need the same setup.
type UiFixtures = {
  loginPage: LoginPage;
};

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

export { expect } from '@playwright/test';

import { test as base } from '@playwright/test';
import { LoginPage } from '@ui/pages/login-page';
import { AppHeader } from '@ui/pages/components/app-header';
import { ResetPasswordPage } from '@ui/pages/reset-password-page';

// Page objects and shared setup for the UI tests: import { test, expect } from '@ui/fixtures/ui-fixtures'.
// A fixture prepares before the test and cleans up after it, even when the test fails. Add one only when
// several specs need the same setup.
type UiFixtures = {
  loginPage: LoginPage;
  appHeader: AppHeader;
  resetPasswordPage: ResetPasswordPage;
};

export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  appHeader: async ({ page }, use) => {
    await use(new AppHeader(page));
  },
  resetPasswordPage: async ({ page }, use) => {
    await use(new ResetPasswordPage(page));
  },
});

export { expect } from '@playwright/test';

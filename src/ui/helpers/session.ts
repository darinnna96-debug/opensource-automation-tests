import type { BrowserContextOptions } from '@playwright/test';

// The logged-in session tests/e2e/auth.setup.ts saves and every e2e project reuses.
export const AUTH_FILE = 'playwright/.auth/user.json';

// Browser storage of a logged-out user. test.use({ storageState: LOGGED_OUT }) starts the tests without the
// saved session, so nothing they do can end it.
export const LOGGED_OUT: BrowserContextOptions['storageState'] = { cookies: [], origins: [] };

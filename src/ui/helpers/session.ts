import type { BrowserContextOptions } from '@playwright/test';

// Browser storage of a logged-out user. test.use({ storageState: LOGGED_OUT }) starts the tests without the
// saved session, so nothing they do can end it.
export const LOGGED_OUT: BrowserContextOptions['storageState'] = { cookies: [], origins: [] };

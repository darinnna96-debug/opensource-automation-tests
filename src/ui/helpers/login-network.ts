import { errors, type Page } from '@playwright/test';
import { TIMEOUT } from '@config/timeouts';
import { APP_PATHS } from '@ui/helpers/app-paths';

// Watches for the login form being sent to the server (POST to /auth/validate) for TIMEOUT.noRequest.
// Gives true if it was sent, false if not. Start it before the action, await it after the UI checks.
export function watchLoginRequest(page: Page): Promise<boolean> {
  return page
    .waitForRequest(
      (request) => request.method() === 'POST' && request.url().includes(APP_PATHS.loginValidate),
      { timeout: TIMEOUT.noRequest },
    )
    .then(
      () => true,
      (error: unknown) => {
        // Only the time-out means "not sent"; any other error (page closed, crashed) fails the test.
        if (error instanceof errors.TimeoutError) return false;
        throw error;
      },
    );
}

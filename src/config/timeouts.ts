// How long the tests wait on the test environment, which can answer slowly under parallel load.
// Use these instead of numbers; tune them once the app is known.
export const TIMEOUT = {
  // The first load of a slow page.
  page: 30_000,
  // An answer after an action: a toast, a saved value, a list after a reload.
  response: 15_000,
  // A toast shows, or closes by itself.
  toast: 10_000,
  // How long to watch for a request that must not be sent.
  noRequest: 1_500,
  // A whole test that needs more than Playwright's 30 s: test.describe.configure({ timeout: TIMEOUT.test }).
  test: 60_000,
  // A test with many slow steps.
  slowTest: 120_000,
  // Waiting for an account lock that another test holds (see src/utils/account-lock.ts).
  lock: 120_000,
} as const;

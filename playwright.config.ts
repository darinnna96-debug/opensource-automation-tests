import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { env } from './src/config/env';

// The logged-in session saved by tests/e2e/auth.setup.ts and reused by every e2e project.
const storageState = 'playwright/.auth/user.json';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  // A broken environment fails everything: stop instead of recording hundreds of failures.
  maxFailures: process.env.CI ? 30 : undefined,
  // The JSON results feed scripts/run-summary.mjs (npm run report:summary). A run that needs its own file sets
  // PLAYWRIGHT_JSON_OUTPUT_FILE; not test-results/, which Playwright empties at the start of every run.
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['json', { outputFile: 'run-results/results.json' }], ['github'], ['list']]
    : [['html', { open: 'never' }], ['json', { outputFile: 'run-results/results.json' }], ['list']],

  use: {
    baseURL: env.feBaseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // In CI a failing test runs 3 times; one video (with the trace) is enough. Locally there are no retries.
    video: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
  },

  projects: [
    // Logs in once and saves playwright/.auth/user.json for the e2e projects.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'e2e-chromium',
      testIgnore: /\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], storageState },
      dependencies: ['setup'],
    },
    {
      name: 'e2e-firefox',
      testIgnore: /\.setup\.ts/,
      use: { ...devices['Desktop Firefox'], storageState },
      dependencies: ['setup'],
    },
    {
      name: 'e2e-webkit',
      testIgnore: /\.setup\.ts/,
      use: { ...devices['Desktop Safari'], storageState },
      dependencies: ['setup'],
    },
  ],
});

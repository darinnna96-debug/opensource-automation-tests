import 'dotenv/config';

// Reads a required env var and throws with a helpful message if it's missing.
function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required env var: ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const env = {
  testEnv: process.env.TEST_ENV ?? 'dev',
  feBaseUrl: required('FE_BASE_URL', process.env.FE_BASE_URL),
  loginPath: process.env.LOGIN_PATH ?? '/login',
  // The main test account; add one pair per extra role when the app needs it.
  // OrangeHRM logs in with a username: TEST_USER_EMAIL holds it (the name is kept for the CI secrets).
  username: process.env.TEST_USER_EMAIL ?? '',
  password: process.env.TEST_USER_PASSWORD ?? '',
};

// True when the main test account is set (TEST_USER_EMAIL and TEST_USER_PASSWORD).
export const hasCredentials = Boolean(env.username && env.password);

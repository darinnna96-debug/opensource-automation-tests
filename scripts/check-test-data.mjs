// Checks that the tests left no data in the test app: no system user named QA-... and no employee with the last
// name QA-Employee (QA_EMPLOYEE_LAST_NAME in src/ui/helpers/test-data.ts). Read-only: two GETs with the saved
// session. Exits with 1 if something is left or the session is not logged in.
// Usage: npm run check:data   (after a run, or `npx playwright test --project=setup`)
import { existsSync } from 'node:fs';
import { request } from '@playwright/test';

// Locally FE_BASE_URL comes from .env; in CI from the repository variable. A variable already set wins.
if (existsSync('.env')) process.loadEnvFile('.env');
const baseURL = process.env.FE_BASE_URL;
const storageState = 'playwright/.auth/user.json';
if (!baseURL) {
  console.error('FE_BASE_URL is not set');
  process.exit(1);
}
if (!existsSync(storageState)) {
  console.error(
    `No saved session (${storageState}): run npx playwright test --project=setup first.`,
  );
  process.exit(1);
}

const api = await request.newContext({ baseURL, storageState });
async function get(path, params) {
  const response = await api.get(path, { params });
  if (!response.ok()) {
    console.error(
      `GET ${path} -> ${response.status()}: the saved session is not logged in or the app failed.`,
    );
    process.exit(1);
  }
  return response.json();
}

// The demo has about 15 users; the limit takes them all.
const users = await get('/web/index.php/api/v2/admin/users', { limit: 500 });
const qaUsers = users.data.map((user) => user.userName).filter((name) => /^qa-/i.test(name));
const employees = await get('/web/index.php/api/v2/pim/employees', {
  nameOrId: 'QA-Employee',
  includeEmployees: 'currentAndPast',
  limit: 50,
});
const qaEmployees = employees.data.map((employee) => `${employee.firstName} ${employee.lastName}`);
await api.dispose();

console.log(`System users: ${users.meta.total}, QA- users: ${qaUsers.length}${list(qaUsers)}`);
console.log(`QA-Employee employees: ${employees.meta.total}${list(qaEmployees)}`);
if (qaUsers.length || employees.meta.total) {
  // Other demo users may use the QA- prefix too: check the names before deleting anything by hand.
  console.log(
    '::error title=Test data left::QA- data is left in the test app (see the names above).',
  );
  process.exit(1);
}
console.log('Clean: no QA- data left.');

function list(names) {
  return names.length ? ` (${names.join(', ')})` : '';
}

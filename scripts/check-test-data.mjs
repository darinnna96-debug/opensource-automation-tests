// Checks that the tests left no data in the test app: no system user and no employee (first name, last name
// QA-Employee) named like uniqueName() in src/ui/helpers/test-data.ts. Other QA- names (other demo users) are
// listed, not counted. Read-only: two GETs with the saved session. Exits with 1 if ours are left or the session is not
// logged in.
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

// uniqueName(): "QA-" + 13 lower-case letters and digits (the time alone is 8, so at least 9).
const ownName = /^QA-[a-z0-9]{9,13}$/;
// The last name of the tests' employees (QA_EMPLOYEE_LAST_NAME).
const qaEmployeeLastName = 'QA-Employee';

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

// The demo had 15 to 90 users; the limit takes them all (a warning below if not).
const users = await get('/web/index.php/api/v2/admin/users', { limit: 500 });
const qaUsers = users.data.map((user) => user.userName).filter((name) => /^qa-/i.test(name));
const ownUsers = qaUsers.filter((name) => ownName.test(name));
const employees = await get('/web/index.php/api/v2/pim/employees', {
  nameOrId: 'QA-Employee',
  includeEmployees: 'currentAndPast',
  limit: 50,
});
const isOwnEmployee = (employee) =>
  employee.lastName === qaEmployeeLastName && ownName.test(employee.firstName);
const ownEmployees = employees.data.filter(isOwnEmployee).map(fullName);
const otherEmployees = employees.data.filter((employee) => !isOwnEmployee(employee)).map(fullName);
await api.dispose();

const otherUsers = qaUsers.filter((name) => !ownName.test(name));
console.log(
  `System users: ${users.meta.total}, left by the tests: ${ownUsers.length}${list(ownUsers)}`,
);
console.log(`QA-Employee employees left by the tests: ${ownEmployees.length}${list(ownEmployees)}`);
// Not ours (not the uniqueName() format): never delete them, they belong to other demo users.
if (otherUsers.length) console.log(`Other QA- users, not counted: ${otherUsers.join(', ')}`);
if (otherEmployees.length) {
  console.log(`Other QA-Employee matches, not counted: ${otherEmployees.join(', ')}`);
}
// More than the limit: the check could miss some.
for (const [what, answer] of [
  ['users', users],
  ['QA-Employee employees', employees],
]) {
  if (answer.meta.total > answer.data.length) {
    console.log(`::warning::${answer.meta.total} ${what}, only ${answer.data.length} checked.`);
  }
}
if (ownUsers.length || ownEmployees.length) {
  console.log(
    '::error title=Test data left::The tests left data in the test app (see the names above).',
  );
  process.exit(1);
}
console.log('Clean: the tests left no data.');

function fullName(employee) {
  return `${employee.firstName} ${employee.lastName}`;
}

function list(names) {
  return names.length ? ` (${names.join(', ')})` : '';
}

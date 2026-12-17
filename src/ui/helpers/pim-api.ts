import type { APIRequestContext } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { QA_PREFIX } from '@ui/helpers/test-data';

type EmployeeSummary = { empNumber: number; firstName: string };

// Deletes the test's own employees (current and past) with exactly this first name, through the app's API, and
// returns how many. Clean-up only: refuses names without the QA- prefix; throws when the search answers in an
// unexpected way, the delete fails, or the employee is still found afterwards.
export async function deleteQaEmployees(
  request: APIRequestContext,
  firstName: string,
): Promise<number> {
  if (!firstName.startsWith(QA_PREFIX)) throw new Error(`Not test data: "${firstName}"`);

  const ids = await findEmployeesByFirstName(request, firstName);
  if (ids.length === 0) return 0;

  const deleted = await request.delete(APP_PATHS.employeesApi, { data: { ids } });
  if (!deleted.ok()) {
    throw new Error(`Deleting employees ${ids.join(', ')} failed: ${deleted.status()}`);
  }
  const left = await findEmployeesByFirstName(request, firstName);
  if (left.length > 0) throw new Error(`Employees ${left.join(', ')} still exist after the delete`);
  return ids.length;
}

// The empNumbers of the employees with exactly this first name.
async function findEmployeesByFirstName(
  request: APIRequestContext,
  firstName: string,
): Promise<number[]> {
  const search = await request.get(APP_PATHS.employeesApi, {
    params: { nameOrId: firstName, includeEmployees: 'currentAndPast', limit: 50 },
  });
  if (!search.ok()) {
    throw new Error(`Employee search for "${firstName}" failed: ${search.status()}`);
  }
  const { data } = (await search.json()) as { data?: EmployeeSummary[] };
  if (!Array.isArray(data)) throw new Error(`Employee search for "${firstName}": no data list`);

  const ids = data
    .filter((employee) => employee.firstName === firstName)
    .map((employee) => employee.empNumber);
  // A unique QA- name matches only the test's own employee: other matches mean the search filter or the
  // firstName field changed, and the clean-up would silently delete nothing.
  if (ids.length < data.length) {
    throw new Error(
      `Employee search for "${firstName}": ${data.length - ids.length} of ${data.length} found have another first name`,
    );
  }
  return ids;
}

import type { APIRequestContext } from '@playwright/test';
import { APP_PATHS } from '@ui/helpers/app-paths';
import { QA_PREFIX } from '@ui/helpers/test-data';

type UserSummary = { id: number; userName: string };

// Deletes the test's own system users with exactly this username, through the app's API, and returns how many.
// Clean-up only: refuses names without the QA- prefix; throws when the search answers in an unexpected way, the
// delete fails, or the user is still found afterwards.
export async function deleteQaUsers(request: APIRequestContext, username: string): Promise<number> {
  if (!username.startsWith(QA_PREFIX)) throw new Error(`Not test data: "${username}"`);

  const ids = await findUsersByUsername(request, username);
  if (ids.length === 0) return 0;

  const deleted = await request.delete(APP_PATHS.usersApi, { data: { ids } });
  if (!deleted.ok())
    throw new Error(`Deleting users ${ids.join(', ')} failed: ${deleted.status()}`);
  const left = await findUsersByUsername(request, username);
  if (left.length > 0) throw new Error(`Users ${left.join(', ')} still exist after the delete`);
  return ids.length;
}

// The ids of the users with exactly this username (the search ignores letter case).
async function findUsersByUsername(
  request: APIRequestContext,
  username: string,
): Promise<number[]> {
  const search = await request.get(APP_PATHS.usersApi, { params: { username, limit: 50 } });
  if (!search.ok()) throw new Error(`User search for "${username}" failed: ${search.status()}`);
  const { data } = (await search.json()) as { data?: UserSummary[] };
  if (!Array.isArray(data)) throw new Error(`User search for "${username}": no data list`);

  const ids = data.filter((user) => user.userName === username).map((user) => user.id);
  // A unique QA- username matches only the test's own user: other matches mean the search or the userName field
  // changed, and the clean-up would silently delete nothing.
  if (ids.length < data.length) {
    throw new Error(
      `User search for "${username}": ${data.length - ids.length} of ${data.length} found have another username`,
    );
  }
  return ids;
}

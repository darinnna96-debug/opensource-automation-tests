import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LOCK_ROOT = path.join(os.tmpdir(), 'ui-automation-account-locks');

/**
 * Cross-process mutual exclusion for tests that mutate a shared account's single
 * mutable resource (e.g. a user profile). Playwright's `test.describe.configure({
 * mode: 'serial' })` only orders tests within one describe block - it does NOT
 * prevent a different file (running in a different worker process) from writing
 * to the same real account concurrently. Since worker processes share this
 * machine's filesystem, an atomic `mkdir` (fails if the directory already exists)
 * works as a simple spin-lock across all of them.
 *
 * Usage: acquire in `beforeEach`, release in `afterEach`, so the lock spans the
 * whole test (baseline reset through assertions), not just one request.
 */
export async function acquireAccountLock(
  accountKey: string,
  staleMs = 5 * 60_000,
): Promise<() => void> {
  fs.mkdirSync(LOCK_ROOT, { recursive: true });
  const lockDir = path.join(LOCK_ROOT, accountKey);

  // How long a Windows EPERM (the directory being removed by another process) may last before it is a real problem.
  const epermUntil = Date.now() + 30_000;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      fs.mkdirSync(lockDir);
      break;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      // Windows answers EPERM while another process is removing the lock directory: the lock is still taken.
      if (code === 'EPERM' && Date.now() > epermUntil) {
        throw new Error(`Account lock ${lockDir}: EPERM for 30 s, check the folder's permissions`);
      }
      if (code !== 'EEXIST' && code !== 'EPERM') throw err;
      // A worker killed while holding the lock never releases it; reclaim locks older than staleMs.
      try {
        if (Date.now() - fs.statSync(lockDir).mtimeMs > staleMs) {
          fs.rmSync(lockDir, { recursive: true, force: true });
          continue;
        }
      } catch {
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  return () => {
    fs.rmSync(lockDir, { recursive: true, force: true });
  };
}

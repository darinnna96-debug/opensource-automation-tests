import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LOCK_ROOT = path.join(os.tmpdir(), 'ui-automation-account-locks');
// How long a Windows EPERM (the lock folder being removed by another process) may last before it is a real problem.
const EPERM_LIMIT_MS = 30_000;

// A lock on one shared account across all workers (serial mode only orders tests inside one file): a folder that
// only one process can create. Take it in beforeEach, call the returned release in afterEach.
export async function acquireAccountLock(
  accountKey: string,
  staleMs = 5 * 60_000,
): Promise<() => void> {
  fs.mkdirSync(LOCK_ROOT, { recursive: true });
  const lockDir = path.join(LOCK_ROOT, accountKey);

  const epermUntil = Date.now() + EPERM_LIMIT_MS;
  for (;;) {
    try {
      fs.mkdirSync(lockDir);
      break;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      // Windows answers EPERM while another process is removing the lock folder: the lock is still taken.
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
        // The folder was just released: try again at once.
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  return () => {
    fs.rmSync(lockDir, { recursive: true, force: true });
  };
}

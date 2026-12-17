// Fails fast when the test environment is down, so an outage shows up as one clear error instead of hundreds of
// failed tests and a huge report. Any answer below 500 counts as up.
// Runs on Node 22.18+ without a build step: node scripts/wait-for-app.ts
import { existsSync } from 'node:fs';

// Locally FE_BASE_URL comes from .env; in CI from the repository variable (there is no .env there). A variable
// that is already set wins over the file.
const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const appUrl = process.env.FE_BASE_URL;
if (!appUrl) {
  console.error('FE_BASE_URL is not set');
  process.exit(1);
}
const attempts = Number(process.env.HEALTH_ATTEMPTS ?? 5);
const pauseMs = Number(process.env.HEALTH_PAUSE_SECONDS ?? 15) * 1000;

// The status code, or why there was no answer at all (DNS, connection refused, timeout).
async function appStatus(): Promise<number | string> {
  try {
    const response = await fetch(appUrl!, { signal: AbortSignal.timeout(20_000) });
    return response.status;
  } catch (error) {
    return `no answer (${(error as Error).cause ?? (error as Error).message})`;
  }
}

let last: number | string = 'no answer';
for (let attempt = 1; attempt <= attempts; attempt++) {
  last = await appStatus();
  if (typeof last === 'number' && last < 500) {
    console.log(`The app is up (GET ${appUrl} -> ${last})`);
    process.exit(0);
  }
  console.log(`Attempt ${attempt}/${attempts}: GET ${appUrl} -> ${last}`);
  if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, pauseMs));
}

// ::error:: shows as a red annotation on the GitHub run page.
console.log(
  `::error title=The app is down::GET ${appUrl} -> ${last} on all ${attempts} attempts, so the tests were not run.`,
);
process.exit(1);

// Checks that every Playwright Docker image (Dockerfile and the CI workflows) has the same version as the
// installed @playwright/test, so the browsers in the image match the test runner. Exits with 1 if not.
import fs from 'node:fs';
import path from 'node:path';

const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const expected = lock.packages['node_modules/@playwright/test']?.version;
if (!expected) {
  console.error('@playwright/test not found in package-lock.json');
  process.exit(1);
}

const workflows = fs
  .readdirSync('.github/workflows')
  .map((file) => path.join('.github/workflows', file));
const problems = [];
let found = 0;

for (const file of ['Dockerfile', ...workflows]) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)/g)) {
    found++;
    if (match[1] !== expected)
      problems.push(`${file}: image v${match[1]}, @playwright/test is ${expected}`);
  }
}

if (problems.length > 0) {
  console.error(
    `Playwright image and @playwright/test differ - update the image to v${expected}-noble:\n- ${problems.join('\n- ')}`,
  );
  process.exit(1);
}
console.log(`All ${found} Playwright images use v${expected}, the same as @playwright/test.`);

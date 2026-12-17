// Turns the JSON report of the @known-bug run into a short list: which bugs are still open and
// which tests now pass (their bug was probably fixed, so the @known-bug tag can be removed).
// Usage: node scripts/known-bugs-summary.mjs <path-to-json-report>
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const file = process.argv[2];
if (!existsSync(file)) {
  console.error(`No results in ${file}: the known-bug run did not finish (see its step).`);
  process.exit(1);
}
const report = JSON.parse(readFileSync(file, 'utf8'));

const tests = [];
const collect = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests)
      tests.push({ title: spec.title, file: spec.file, status: test.status });
  }
  for (const child of suite.suites ?? []) collect(child);
};
report.suites.forEach(collect);

const open = tests.filter((test) => test.status !== 'expected');
const fixed = tests.filter((test) => test.status === 'expected');

const lines = [
  `### Known bugs: ${open.length} still open, ${fixed.length} look fixed`,
  '',
  ...open.map((test) => `- OPEN: ${test.title} (${test.file})`),
  ...fixed.map((test) => `- PASSES NOW (remove the @known-bug tag): ${test.title} (${test.file})`),
];

console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');

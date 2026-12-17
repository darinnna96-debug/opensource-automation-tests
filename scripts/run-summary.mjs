// Turns the JSON results of a Playwright run into a short summary for the team: results per browser, the
// failed and flaky tests, the slowest tests, and how many test cases are automated. In GitHub Actions it is
// written to the run's summary page, locally to the terminal. It never changes the run's result.
// Usage: node scripts/run-summary.mjs [json-report ...]   (default: every .json file in run-results/)
// REPORT_URL (optional): link to the HTML report of this run.
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const RESULTS_DIR = 'run-results';
const CASES_DIR = '.claude/skills/design-test-cases/test-cases';
const SETUP_PROJECT = 'setup';
const SLOWEST = 5;
const ERROR_LENGTH = 200;

const reportFiles =
  process.argv.length > 2
    ? process.argv.slice(2)
    : existsSync(RESULTS_DIR)
      ? readdirSync(RESULTS_DIR)
          .filter((name) => name.endsWith('.json'))
          .map((name) => path.join(RESULTS_DIR, name))
      : [];

// ---- Test results ----

const tests = [];
const runErrors = [];
const commands = [];
let runTime = 0;
let maxRetries = 0;
let partial = false;
let linux = false;
let failOnFlaky = false;
const commits = new Set();
const runLinks = new Set();
const htmlReports = new Set();

// What was run: `playwright test <args>`. Named files, --grep, --only-changed, --last-failed or --shard mean only
// part of the suite ran (--grep-invert does not: it only leaves out e.g. the known bugs).
const describeCommand = (report) => {
  const argv = report.config?.argv ?? [];
  const args = argv.slice(argv.indexOf('test') + 1);
  args.forEach((arg, index) => {
    const previous = args[index - 1] ?? '';
    const isValue = previous.startsWith('-') && !previous.includes('=');
    if (/^(-g|--grep|--only-changed|--last-failed|--shard)(=|$)/.test(arg)) partial = true;
    if (!arg.startsWith('-') && !isValue) partial = true;
  });
  if (argv.length) commands.push(`playwright test ${args.join(' ')}`.trim());
  if (report.config?.rootDir && !/^[A-Za-z]:[\\/]/.test(report.config.rootDir)) linux = true;
};

const collect = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      const last = test.results.at(-1);
      tests.push({
        title: spec.title,
        where: `${spec.file}:${spec.line}`,
        project: test.projectName,
        status: test.status, // expected | unexpected | flaky | skipped
        duration: last?.duration ?? 0,
        error: last?.error?.message ?? last?.errors?.[0]?.message,
      });
    }
  }
  for (const child of suite.suites ?? []) collect(child);
};

for (const file of reportFiles) {
  const report = JSON.parse(readFileSync(file, 'utf8'));
  report.suites.forEach(collect);
  describeCommand(report);
  for (const project of report.config?.projects ?? [])
    if (project.name !== SETUP_PROJECT) maxRetries = Math.max(maxRetries, project.retries ?? 0);
  runErrors.push(...(report.errors ?? []).map((error) => error.message));
  runTime += report.stats?.duration ?? 0;
  // --fail-on-flaky-tests (Nightly): a test that passed only on a retry fails the whole run.
  if (report.config?.failOnFlakyTests) failOnFlaky = true;
  // In CI Playwright records the commit and the run's page (only the hash and branch are shown, nothing personal).
  const git = report.config?.metadata?.gitCommit;
  if (git?.shortHash) commits.add(git.branch ? `${git.shortHash} (${git.branch})` : git.shortHash);
  if (report.config?.metadata?.ci?.buildHref) runLinks.add(report.config.metadata.ci.buildHref);
  // Downloaded CI results: the HTML report sits next to run-results/.
  const html = path.resolve(path.dirname(file), '..', 'playwright-report');
  if (html !== path.resolve('playwright-report') && existsSync(html)) htmlReports.add(html);
}

const stripColors = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');
const firstLine = (text) => {
  const line =
    stripColors(text ?? '')
      .split('\n')
      .find((part) => part.trim()) ?? 'no error message';
  const short =
    line.trim().length > ERROR_LENGTH ? `${line.trim().slice(0, ERROR_LENGTH)}...` : line.trim();
  return `\`${short.replace(/`/g, "'")}\``;
};
const cell = (text) => text.replace(/\|/g, '\\|');
const BROWSERS = { 'e2e-chromium': 'Chromium', 'e2e-firefox': 'Firefox', 'e2e-webkit': 'WebKit' };
const browser = (project) => BROWSERS[project] ?? project;
const time = (ms) => {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
};
const count = (list, status) => list.filter((test) => test.status === status).length;

const setup = tests.filter((test) => test.project === SETUP_PROJECT);
const suiteTests = tests.filter((test) => test.project !== SETUP_PROJECT);
const projects = [...new Set(suiteTests.map((test) => test.project))].sort();
const failed = suiteTests.filter((test) => test.status === 'unexpected');
const flaky = suiteTests.filter((test) => test.status === 'flaky');
const ran = suiteTests.filter((test) => test.status !== 'skipped');
const passed = count(ran, 'expected') + flaky.length;

const lines = [];

if (tests.length === 0 && runErrors.length === 0) {
  lines.push('### Test results', '', 'No test results found: no tests ran.');
} else {
  const setupFailed = setup.some((test) => test.status === 'unexpected');
  if (ran.length === 0) {
    const reason = setupFailed ? 'the login setup failed' : 'every test was skipped';
    lines.push(`### Test results: no tests ran (${reason})`, '');
  } else {
    const headline = [`${passed} of ${ran.length} passed`];
    if (failed.length) headline.push(`${failed.length} failed`);
    if (flaky.length) headline.push(`${flaky.length} only on a retry`);
    lines.push(`### Test results: ${headline.join(', ')}`, '');
  }

  // The result GitHub (or the terminal) shows for the run, and why it failed.
  const reasons = [];
  if (setupFailed) reasons.push('the login setup failed');
  else if (ran.length === 0) reasons.push('no tests ran');
  if (failed.length) reasons.push(`${failed.length} test${failed.length > 1 ? 's' : ''} failed`);
  if (runErrors.length) reasons.push('an error outside the tests');
  if (failOnFlaky && flaky.length)
    reasons.push('flaky tests count as failures in this run (`--fail-on-flaky-tests`)');
  lines.push(
    reasons.length ? `**Run result: failed** - ${reasons.join(', ')}` : '**Run result: passed**',
    '',
  );

  for (const step of setup.filter((test) => test.status === 'unexpected'))
    lines.push(
      `**The login setup failed**, so the tests that need it did not run: ${firstLine(step.error)}`,
      '',
    );
  for (const error of runErrors) lines.push(`**Error outside the tests:** ${firstLine(error)}`, '');

  if (commands.length) {
    const scope = partial ? ' - partial run (named files or a filter)' : '';
    const commandList = commands.map((command) => `\`${command}\``).join(', ');
    const where = runLinks.size ? 'Linux (CI)' : linux ? 'Linux (Docker or CI)' : 'Windows';
    const commit = commits.size ? `, commit ${[...commits].join(', ')}` : '';
    lines.push(`Run: ${commandList} on ${where}${commit}${scope}`, '');
  }

  if (projects.length) {
    // Without retries Playwright cannot tell a flaky test from a failed one.
    const flakyCount = (own) => (maxRetries ? count(own, 'flaky') : 'n/a');
    lines.push(
      '| Browser | Passed | Failed | Flaky (passed on a retry) | Skipped / not run |',
      '|---|---|---|---|---|',
    );
    for (const project of projects) {
      const own = suiteTests.filter((test) => test.project === project);
      lines.push(
        `| ${browser(project)} | ${count(own, 'expected')} | ${count(own, 'unexpected')} | ${flakyCount(own)} | ${count(own, 'skipped')} |`,
      );
    }
    lines.push('', `Run time: ${time(runTime)}`);
    if (!maxRetries)
      lines.push('', 'Flaky: n/a - this run had no retries, so a flaky test counts as failed.');
    lines.push('');
  }

  if (failed.length) {
    lines.push(`#### Failed (${failed.length})`, '');
    for (const test of failed)
      lines.push(
        `- ${browser(test.project)}: ${cell(test.title)} (${test.where})`,
        `  ${firstLine(test.error)}`,
      );
    lines.push('');
  }

  if (flaky.length) {
    lines.push(`#### Flaky: passed only on a retry (${flaky.length})`, '');
    for (const test of flaky)
      lines.push(`- ${browser(test.project)}: ${cell(test.title)} (${test.where})`);
    lines.push('');
  }

  const slowest = [...ran].sort((a, b) => b.duration - a.duration).slice(0, SLOWEST);
  if (slowest.length) {
    lines.push(
      `#### Slowest ${slowest.length} tests`,
      '',
      '| Time | Browser | Test |',
      '|---|---|---|',
    );
    for (const test of slowest)
      lines.push(`| ${time(test.duration)} | ${browser(test.project)} | ${cell(test.title)} |`);
    lines.push('');
  }
}

// ---- Test cases (from the test-case documents) ----

const caseFiles = existsSync(CASES_DIR)
  ? readdirSync(CASES_DIR).filter((name) => name.endsWith('.md'))
  : [];
const caseLines = [];

for (const name of caseFiles) {
  // Without the byte-order mark some Windows editors add, the first case heading would not match.
  const text = readFileSync(path.join(CASES_DIR, name), 'utf8').replace(/^﻿/, '');
  const cases = text
    .split(/^#{2,3} (?=TC-[A-Z]+-\d+)/m)
    .slice(1)
    .map((block) => ({
      priority: block.match(/Priority:\s*(P\d)/)?.[1] ?? '?',
      level: block.match(/Level:\s*(\w+)/)?.[1] ?? '?',
      status: block.match(/Status:\s*(\w+)/)?.[1] ?? '?',
      automated: /Existing test:\s*covered/.test(block),
    }))
    .filter((testCase) => testCase.status !== 'Withdrawn');
  if (!cases.length) continue;

  // Per priority: automated of the Ready cases (Blocked ones cannot be automated yet), plus the Blocked count.
  const byPriority = [...new Set(cases.map((testCase) => testCase.priority))]
    .sort()
    .map((priority) => {
      const own = cases.filter((testCase) => testCase.priority === priority);
      const ready = own.filter((testCase) => testCase.status !== 'Blocked');
      const blockedHere = own.length - ready.length;
      const automatedHere = ready.filter((testCase) => testCase.automated).length;
      return `${priority} ${automatedHere}/${ready.length}${blockedHere ? ` (+${blockedHere} Blocked)` : ''}`;
    });
  const automated = cases.filter((testCase) => testCase.automated).length;
  const open = cases.filter((testCase) => !testCase.automated);
  const blocked = open.filter((testCase) => testCase.status === 'Blocked').length;
  const manual = open.filter((testCase) => testCase.level === 'Manual').length;
  const details = [
    blocked && `${blocked} Blocked (waiting for answers)`,
    manual && `${manual} of them manual`,
  ]
    .filter(Boolean)
    .join(', ');
  const allBlocked = open.length > 0 && blocked === open.length;
  const notYet = !open.length
    ? '-'
    : allBlocked
      ? details
      : `${open.length}${details ? `: ${details}` : ''}`;
  caseLines.push(
    `| ${name.replace(/\.md$/, '')} | ${automated} of ${cases.length} | ${byPriority.join(', ')} | ${notYet} |`,
  );
}

if (caseLines.length) {
  lines.push(
    '#### Test cases automated',
    '',
    '| Feature | Automated (all cases) | By priority (automated / Ready) | Not automated yet |',
    '|---|---|---|---|',
  );
  lines.push(...caseLines, '');
}

// ---- Link to the full report ----

const runUrl = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : undefined;
const reportUrl = process.env.REPORT_URL || runUrl;
if (reportUrl)
  lines.push(`Full report (screenshots, traces): [HTML report download](${reportUrl})`);
else if (runLinks.size || htmlReports.size) {
  // Downloaded CI results: the run's page, and the downloaded HTML report.
  const parts = [
    ...[...runLinks].map((link) => `[the run's page](${link}) (artifact "playwright-report")`),
    ...[...htmlReports].map((folder) => `\`npx playwright show-report "${folder}"\``),
  ];
  lines.push(`Full report (screenshots, traces): ${parts.join(', or ')}`);
} else lines.push('Full report (screenshots, traces): `npm run report`');

const summary = lines.join('\n');
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n');

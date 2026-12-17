// Decides how strict the PR gate must be, from the files a change touches.
//
// Usage:  node scripts/select-tests.mjs [baseRef]            (default: origin/main)
//         node scripts/select-tests.mjs --files a.ts,b.md    (simulate a change, for checking the rules)
//
// Prints a summary and, when run in GitHub Actions, writes these outputs:
//   risk = low | medium | high   how risky the change is
//   ui   = none | targeted | full what to run: nothing, @critical + the tests affected by the change, everything
//   base = <sha>                  the commit to compare against (used by --only-changed)
import { execSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

// Files whose change can affect every test: everything runs.
const HIGH_RISK = [
  /^src\/ui\/fixtures\//,
  /^src\/ui\/pages\/base-page\.ts$/,
  /^src\/config\//,
  /^src\/utils\//,
  /^tests\/e2e\/auth\.setup\.ts$/,
  /^playwright\.config\.ts$/,
  /^package(-lock)?\.json$/,
  /^tsconfig.*\.json$/,
  /^\.github\//,
  /^scripts\//,
  /^\.eslintrc/,
  /^\.prettierrc/,
];

// Files that never change test behaviour.
const DOCS = [/\.md$/i, /^\.claude\//, /^\.gitignore$/, /^LICENSE/];

// Test code and the helpers it imports: Playwright's --only-changed follows the imports.
const TEST_CODE = [/^tests\/e2e\//, /^src\/ui\//];

const matches = (rules, file) => rules.some((rule) => rule.test(file));

function git(command) {
  return execSync(`git ${command}`, { encoding: 'utf8' }).trim();
}

function changedFiles(base) {
  const tracked = git(`diff --name-only ${base}`);
  const untracked = git('ls-files --others --exclude-standard');
  return [...new Set([...tracked.split('\n'), ...untracked.split('\n')])].filter(Boolean);
}

export function classify(files) {
  const high = files.filter((file) => matches(HIGH_RISK, file));
  const code = files.filter((file) => !matches(DOCS, file) && !matches(HIGH_RISK, file));
  // Anything outside tests/ and src/ that isn't documentation is unknown, so it is treated as risky.
  const unknown = code.filter((file) => !matches(TEST_CODE, file));

  if (high.length > 0 || unknown.length > 0)
    return { risk: 'high', ui: 'full', why: [...high, ...unknown] };
  if (code.length > 0) return { risk: 'medium', ui: 'targeted', why: code };
  return { risk: 'low', ui: 'none', why: files };
}

const args = process.argv.slice(2);
const filesFlag = args.indexOf('--files');
let files;
let base = 'none';

if (filesFlag !== -1) {
  files = args[filesFlag + 1].split(',').filter(Boolean);
} else {
  const ref = args[0] ?? 'origin/main';
  base = git(`merge-base ${ref} HEAD`);
  files = changedFiles(base);
}

const result = classify(files);

const lines = [
  `Changed files: ${files.length}`,
  `Risk: ${result.risk}`,
  `UI tests: ${result.ui === 'none' ? 'not needed' : result.ui === 'full' ? 'full suite (Chromium)' : 'critical + affected (Chromium)'}`,
  result.risk === 'high'
    ? `High-risk files: ${result.why.slice(0, 5).join(', ')}${result.why.length > 5 ? ', ...' : ''}`
    : '',
].filter(Boolean);

console.log(lines.join('\n'));

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `risk=${result.risk}\nui=${result.ui}\nbase=${base}\n`);
}
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### Change risk: ${result.risk}\n\n${lines.map((line) => `- ${line}`).join('\n')}\n`,
  );
}

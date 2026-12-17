---
name: explore-feature
description: >-
  Explore one feature of the app under test in the live test environment (logged-in browser session) and write an
  exploration document: how to reach it, screens and elements, flows, rules and limits, exact messages, findings
  tagged BUG / QUESTION / IDEA / RISK / NOTE, and what was covered.
  Use when: "explore <feature>", "onboarding on a feature", "what does <feature> do", before writing test cases
  for an area. Not for writing test cases or tests (that is the next step).
argument-hint: <feature> [part], e.g. "login" or "profile edit"
---

# Explore a feature

Feature to explore: **$ARGUMENTS** (if empty, ask which feature and which part).

The goal is a document that a person, or the test-case step after this, can rely on: only what was seen in
the app, exact texts, and every unclear point written down as a question. Method: session-based exploratory
testing (charter, heuristics, tagged notes, debrief), adapted to this project.

## Rules (always)

- Test environment only: the FE URL in `.claude/qa-project-context.md` "Project". Never production.
- Never read `.env` in any form, never type a password, never sign in through a form yourself. Use the saved
  session `playwright/.auth/user.json`. If it is missing or expired, ask the user to run
  `npx playwright test --project=setup`. Another role (second account) needs its own saved session: ask first.
- Observe first. Change data only when a flow needs it, only data named `QA-...`, and delete it afterwards
  through the app. Never touch data you did not create; ask first.
- Never start a payment, subscription, account or profile change, an email to real people, or anything that costs
  money, without asking.
- Write down only what you saw. A guess is a QUESTION, not a fact.
- Do not add anything to `bug-reports.md`, and do not write test cases or tests: show the findings to the user
  and stop.

## Steps

### 1. Prepare

1. Read `.claude/qa-project-context.md` (app, accounts, known behaviour, rules) and the bugs and open questions for
   this area in `bug-reports.md`, so known issues are referenced, not rediscovered.
   If there is a product specification in `.claude/skills/explore-feature/references/` (see "Project"), read the
   feature's sections: routes, rules, limits, acceptance criteria. A specification describes what was planned, not
   the running app: compare it with what you see, and write every difference as a QUESTION or BUG ("spec says X,
   app does Y").
2. If `.claude/skills/explore-feature/explorations/<feature>.md` exists, read it: this run updates it (say what
   changed), it does not start over.
3. Write the charter(s), one sentence each (examples in `references/session-templates.md`):
   `Explore <part of the feature> with <data, roles, conditions> to discover <what you want to learn>`.
   A big feature gets several charters (one per part), explored one after another.

### 2. Explore in the browser

Use the Playwright MCP server (`.mcp.json`): it opens the app logged in with the saved session, sends no page
snapshots and no images (to save tokens), and saves files in `.claude/skills/explore-feature/explorations/`. Never
call `browser_snapshot`.
- Go to a page: `browser_navigate`.
- Read the page: `browser_evaluate` with a small function that returns only what you need, e.g. the
  `innerText` of a region, or the `outerHTML` (without `<svg>`) of the elements you are studying.
- Act: `browser_run_code_unsafe` with Playwright code that uses text-free locators, e.g.
  `await page.locator('main form button[type="submit"]').click()`. This also proves the locator works.
- Requests the page sent: `browser_network_requests`. Screenshots: `browser_take_screenshot` with
  `filename: '<feature>/01-list.png'` (saved under `.claude/skills/explore-feature/explorations/`, not shown to you).

Use a small Playwright script in the session scratchpad instead (`NODE_PATH=<repo>/node_modules node x.cjs`,
`chromium`, `storageState: '<repo>/playwright/.auth/user.json'`) only to repeat an action many times, to mock a
server error with `page.route`, or for the logged-out view (a context without `storageState`). If the MCP tools
are missing or not logged in, ask the user to restart the session (and to refresh the saved session with
`npx playwright test --project=setup`).

For every screen record:
- **How to get there:** menu item, button, URL (with parameters), and what a logged-out user gets.
- **Elements:** what each control does, and a locator that does not depend on visible text (`data-testid`,
  attributes, `name`, `aria-*`, component classes, structure), found from the element's `outerHTML` and tried
  with an action.
- **Exact texts** the user sees: titles, labels, descriptions, toasts, field errors, empty states.
- **Screenshots** of each state in `.claude/skills/explore-feature/explorations/<feature>/` (e.g. `01-list.png`).

Then follow the session flow in `references/session-templates.md`: happy path first, then the heuristics in
`references/heuristics-and-automation.md` (boundaries, states, errors, "what if"). For each observation add a
row to the session log with a tag:
- **BUG** - clearly wrong (say why: which rule, text or other screen it contradicts)
- **QUESTION** - not sure it is intended; ask the dev team
- **IDEA** - something worth a test case later
- **RISK** - may break or be hard to test (timing, shared data, slow loading)
- **NOTE** - useful fact, nothing to do

When something odd happens: repeat it, vary one thing (data, browser, reload), and note how often it happens.

### 3. Clean up

Delete every `QA-...` item you created, then run the clean-up check (`.claude/qa-project-context.md` "Test data";
until there is one, look in the app) and record the result in the document.

### 4. Write the document

Write `.claude/skills/explore-feature/explorations/<feature>.md` with the template in
`references/session-templates.md` (same sections every time, so the test-case step can read it). Keep it short and
factual; tables over prose. Note new app facts (UI library, stable classes, slow pages) in
`.claude/qa-project-context.md`.

### 5. Report and stop

Tell the user in a few lines: charters covered (covered / partial / not explored), the BUG and QUESTION items,
and the document path. Ask whether to add the BUG items to `bug-reports.md`. Writing test cases is the next,
separate step: `/design-test-cases <feature>`.

## Done when

- Every charter is marked covered, partial or not explored, with the reason for anything not covered.
- Every element in the document has a text-free locator; every message is quoted exactly.
- Every BUG and QUESTION has steps to see it again.
- Test data is deleted and the clean-up check is clean.

## References

- `references/session-templates.md` - charter examples, session flow, session log, the exploration document
  template.
- `references/heuristics-and-automation.md` - test-idea banks and how a finding later becomes a test (rules of
  this repo).

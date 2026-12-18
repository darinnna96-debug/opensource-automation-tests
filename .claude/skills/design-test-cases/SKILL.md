---
name: design-test-cases
description: >-
  Design UI test cases for one feature from its exploration document
  (.claude/skills/explore-feature/explorations/<feature>.md): extract the rules, risks and open questions,
  build a coverage matrix, write full test cases (ID, user-language title, priority, level, preconditions,
  test data, steps with exact expected results) and mark which existing tests already cover each case.
  Use when: "design test cases for <feature>", "test cases from the exploration", after /explore-feature.
  Not for exploring the app (that is explore-feature) or writing test code (the next step).
argument-hint: <feature>, e.g. "login"
---

# Design test cases

Feature: **$ARGUMENTS** (if empty, ask which feature).

The goal is a reviewed list of test cases that the QA engineer approves before any test is written: every case traceable
to something seen in the app or written in the spec, with exact expected results, and with the existing tests mapped so
nothing is written twice.

## Rules (always)

- Work only from sources: the exploration document, the product specification (if any), `bug-reports.md`,
  `.claude/qa-project-context.md`, the existing tests. Never invent a message, a limit or a behaviour. A missing
  answer becomes a QUESTION and the case is marked **Blocked** until it is answered.
- Expected results are the correct behaviour. A case that fails today because of a bug keeps the correct
  expectation and notes the bug ("fails now: BUG-07").
- Titles follow the repo rule: what the user can do or sees, plain words, present tense ("User cannot save an item
  with an empty name"); no "should", no HTTP verbs unless they are the point.
- This repo has UI tests only. Cases check what the user sees (exact text, URL, attribute, state after reload).
  What only the server can show is either a UI case with a short reason for its request check, or **Manual**.
- Do not open the app, do not write test code, do not change `bug-reports.md` or the tests. Stop after the document.

## Steps

### 1. Read the sources

1. `.claude/skills/explore-feature/explorations/<feature>.md` (required; if missing, ask the user to run
   `/explore-feature <feature>` first) and look at its screenshots when a screen is unclear.
2. The feature's sections in the product specification (`.claude/skills/explore-feature/references/`, named in
   `.claude/qa-project-context.md` "Project"; skip if there is none).
3. `bug-reports.md` (bugs and open questions for the area) and `.claude/qa-project-context.md`. A case that needs
   an account or role we do not have is **Blocked** until it exists.
4. If `.claude/skills/design-test-cases/test-cases/<feature>.md` exists, read it: keep every existing ID and its
   meaning, add new cases with the next free number, mark removed ones "Withdrawn" (never renumber).

### 2. Extract rules, risks and questions

Follow `references/coverage-and-priority.md`:
- **Rules** `R-1, R-2, ...`: one behaviour each, with its source: `seen` (exploration, with the session-log row),
  `spec` (spec section), `bug` (BUG-xx), or `assumed` (inferred; becomes a QUESTION, never an expected result).
- **Invariants** `INV-1, ...`: what must always hold (e.g. a user sees only their own items).
- **Risks**: what can break, with impact and probability (1-5 each).
- **Questions**: everything the sources do not answer; include the exploration document's QUESTION items.

### 3. Build the coverage matrix

One row per scenario: rule -> scenario -> category -> priority -> level -> existing test. Categories: happy path,
boundary, negative, state (reload, back, direct link), error handling, permissions, accessibility, concurrency.
Every rule gets at least one happy and one negative or boundary row where that makes sense; every invariant and
every risk with score 8+ gets a row; no two rows test the same thing.

### 4. Find the existing tests

Search `tests/` (titles, `TC-` comments, describe names) for each row. Mark it `covered` (file + title), `partly`
(what is missing) or `missing`. Note tests that check something no row asks for (possible gap in the exploration).

### 5. Write the test cases

Use the template in `references/test-case-template.md` for every row that is not `covered`, and a short entry for
the covered ones (ID + existing test). IDs: `TC-<AREA>-<NNN>` (area codes in the template; add new ones there).
Take exact texts and text-free locators from the exploration document.

### 6. Check your own cases

Run the self-check in `references/test-case-template.md` (vague steps, missing data, several expectations in one
step, expected results without a source). Fix what it finds before writing the file.

### 7. Write the document and stop

Write `.claude/skills/design-test-cases/test-cases/<feature>.md` (structure in the template). Then tell the user in a
few lines: number of cases by priority and level, how many are already covered / partly / missing, the Blocked
cases and their questions, and the document path. Ask the QA engineer to review and approve. Writing the tests is the
next, separate step.

## Done when

- Every rule and invariant is in the matrix; every case traces to a rule and a source.
- Every expected result is exact (text, value, URL, attribute, count) and comes from a source.
- Every case says which existing test covers it, or that none does.
- Questions are listed, and the cases that depend on them are marked Blocked.

## References

- `references/coverage-and-priority.md` - extracting rules, risks and invariants, the coverage matrix, scenario
  categories, priority scoring, choosing UI or manual, what to automate first.
- `references/test-case-template.md` - the case format, area codes, the output document template, the self-check.

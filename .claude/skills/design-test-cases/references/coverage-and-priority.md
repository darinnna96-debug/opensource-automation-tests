# Coverage and priority

How to turn an exploration document into a coverage matrix (extract -> analyse -> map -> scenarios -> oracles).

## 1. Rules: separate what was seen from what is assumed

| Source tag | Meaning | Can it be an expected result? |
|---|---|---|
| `seen` | Observed in the app (exploration session-log row #) | Yes |
| `spec` | Written in the product specification | Yes, but if the app does something else it is a QUESTION or BUG first |
| `bug` | Recorded in `bug-reports.md` (confirmed or answered by the dev team) | Yes (the correct behaviour) |
| `assumed` | Inferred, not stated anywhere | No: write a QUESTION, mark the case Blocked |

One behaviour per rule: "Name is required" and "Name must be at least 3 characters" are two rules.

## 2. Invariants, risks and questions

- **Invariants:** must hold after any action. Examples: a user sees only their own items; a count shown on the page
  equals the rows the list can page through; a deleted item is gone everywhere (list, URL, search).
- **Risks:** `Risk | Impact 1-5 | Probability 1-5 | Score | Source`.
  - Impact: 5 money values or other users' data wrong/exposed; 4 main flow broken or data lost; 3 flow disrupted,
    workaround exists; 2 cosmetic or minor UX; 1 no user impact.
  - Probability: 5 already seen failing or flaky (BUG, intermittent); 4 recent change or no tests; 3 complex
    logic; 2 stable with tests; 1 simple and well tested.
- **Questions:** anything the sources leave open. Copy the exploration's QUESTION items; add new ones.

## 3. Coverage matrix

| Rule | TC | Scenario | Category | Priority | Level | Existing test |
|---|---|---|---|---|---|---|
| R-4 | TC-ITM-012 | Create with a 2-character name | Boundary | P1 | UI | missing |

Categories to go through for every feature:
- **Happy path** - the user does what the feature is for.
- **Boundary** - min - 1, min, max, max + 1; empty; only spaces; spaces around; 0, 1, many items; page size edges.
- **Negative** - invalid input, duplicate, not allowed.
- **State** - reload, back button, direct link, two tabs, double click, after delete.
- **Error handling** - server error and lost connection (mocked with `page.route`), slow answer.
- **Permissions** - logged out, another role, another user's id.
- **Accessibility** - labels, `aria-*`, keyboard, one `<main>`.
- **Concurrency** - two actions on the same item (only where shared data makes it real).

Check after building it: every rule has a row; every invariant has a row; every risk with score 8+ has a row; no
duplicates.

## 4. Priority

`score = impact x probability` of the rule's main risk:

| Priority | Score | Typical |
|---|---|---|
| P0 | 15-25, or any auth / data ownership / money value rule | login, create, open, delete; another user's data |
| P1 | 8-14 | validations, rename rules, what is kept after a reload |
| P2 | 1-7 | texts, cosmetic, rare paths |

The repo's risk tags stay per area (`@critical` login/session, payments, data ownership; `@standard`; `@slow`);
note the tag the test will get.

## 5. Level: UI or manual

- **UI** - anything the user sees: texts, URL, state after reload, dialogs, toasts. Checks are exact
  (`toHaveText`, `toHaveURL`, `toHaveAttribute`); the app's API only for setup and clean-up, or a request check
  for what the UI cannot show (with the reason in the case).
- **Manual** - real emails (notifications), visual judgement, anything that costs money or changes a real account,
  server rules that only a direct API call can reach (this repo has no API suite).

## 6. Expected results (oracles), decided separately from the steps

For each case decide how a pass is proven, using the strongest check that exists:
- UI state: exact text / value / attribute / URL.
- Persistence: the same check after a reload.
- Negative: what must not happen (no request sent, nothing saved, no navigation) - a request check only when the UI
  cannot show it, with a comment.

## 7. What to automate first

Automate first: P0 and P1 cases on stable screens that run on every change. Keep manual or later: cases blocked by
a question, flaky/intermittent areas until the bug is fixed, real emails, one-off checks.

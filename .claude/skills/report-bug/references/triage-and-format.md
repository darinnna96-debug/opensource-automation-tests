# Triage and the bug-reports.md format

Reproduce -> minimise -> isolate -> capture; flaky vs environment vs data; severity, deduplication, environment
failures are not bugs, short evidence.

## Is it a bug?

| What the failure shows | Class | What to do |
|---|---|---|
| Login/page/request timeout, 502/504, `wait-for-app` fails, many unrelated tests fail at once | Environment | Not a bug. Rerun later or alone; tell the user |
| Passes alone, fails with other tests; leftover `QA-` data; "#2" names | Test data / isolation | Test problem (data, lock). Tell the user |
| Element not found, strict mode (2 elements), locator from an old layout | Test (locator) | Test problem. Check the DOM; fix via the write skill |
| The expected value has no source (case/exploration/spec/dev answer) | Test (expectation) | Ask; do not report |
| The app shows something other than the confirmed behaviour, reproducibly (also sometimes, with a count) | **App bug** | Reproduce, minimise, report |
| Same symptom as a `bug-reports.md` entry | Known | Add evidence only if new (browser, frequency) |
| A bug marked fixed fails again | Regression | Reopen that BUG ("regression, retested <date>") |

Frequency: rerun alone and with `--repeat-each=3`; report "always" or "n of m runs, <browsers>". Only a bug that
never reproduces after matching the browser and data is "not reproducible" - say what was tried.

## Severity (High / Medium / Low)

| Severity | Meaning | Examples |
|---|---|---|
| High | Wrong money values, other users' data shown, data saved although refused, main flow broken | a total that ignores a discount; another user's item opens by its URL |
| Medium | A feature does the wrong thing, a setting is lost, the page crashes, no feedback on a failure that matters | the sort order resets after an edit; a crash page |
| Low | Silent validation, small inconsistencies, accessibility/text issues | an empty name fails with no message; a typo; an icon button without a name |

The dev team's priority is written separately when they answer ("Dev priority" column).

## Table row (top of the file)

```markdown
| BUG-NN | <short title: what is wrong> | UI | Medium | - | Waiting for confirmation |
```

Columns: ID, Title, Area, Severity (QA), Dev priority, Status.

## Entry (before "## Open questions")

```markdown
## BUG-NN: <same title>

- **Area:** `<page URL>` (found <YYYY-MM-DD> by "<test title>", <browsers>)
- **Severity:** <High/Medium/Low> (<one line why>)

**Steps** (minimal; logged in as the main test user unless stated)
1. ...
2. ...

**Expected:** <exact text / URL / state>, and the source (test case TC-..., spec section, dev answer).

**Actual:** <exact text / URL / state>. <How often: always | n of m runs, browsers.>

**Test:** `<spec file>` ("<test title>", TC-...). Fails until fixed.

**Possible cause:** <only if seen, e.g. "the form sends `name: \"\"` after trimming"> (optional)

**Suggested fix:** <one line> (optional)

---
```

Keep evidence short: the message, the URL, the request and answer if relevant - 5-10 lines, never the whole log.
Screenshot paths from `test-results/` are temporary; copy one into the entry only when the user asks.

## Example

```markdown
## BUG-NN: Creating an item with a name of only spaces fails silently

- **Area:** "Create item" dialog, `/items/new` (found <date> by exploration; Chromium)
- **Severity:** Low (nothing is saved, but the user gets no message)

**Steps**
1. Open `/items/new`, click CREATE ITEM.
2. Type three spaces as the name, click CREATE.

**Expected:** "Name is required" under the field (exploration: the same message as for an empty name).

**Actual:** no message, the dialog stays open; the form sends `{"name": ""}` and gets a 400 answer that is not
shown. Always.
```

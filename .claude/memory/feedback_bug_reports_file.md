---
name: feedback-bug-reports-file
description: "Bugs and open questions go into bug-reports.md in the repo root, when the QA engineer asks or agrees"
metadata:
  type: feedback
---

When a bug or an open question for the dev team is found (by a failing test, an exploratory session or a manual
check), tell the QA engineer and add it to `bug-reports.md` in the repo root (next to README.md) when they ask or agree:
a new BUG-NN entry with steps, expected, actual, test and suggested fix, plus a row in the summary table; or a line
under "Open questions". Update an entry when its status changes (confirmed, fixed, by design).

**Why:** the user asked (2026-10-08) for one place that holds all bug reports, kept next to README in the repo.
Later they asked that entries be added only when they ask (the skills explore-feature and report-bug ask first).

**How to apply:** also mention the new entry in the "Current status" of `.claude/qa-project-context.md`
([[project-status-section]]). Do not copy the reports into README.md.

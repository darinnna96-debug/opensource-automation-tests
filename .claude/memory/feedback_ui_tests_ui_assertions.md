---
name: feedback-ui-tests-ui-assertions
description: UI tests must assert through the UI; request/server checks only when the UI cannot show the result
metadata:
  type: feedback
---

In UI (e2e) tests the assertions are UI checks: visible text, values, messages, URL, and a reload to prove a change
stayed. Check a request or the server only when there is no way to see it in the UI (a request that must not be
sent, a field the UI never shows), with a short comment saying why. Setup/cleanup through the app's API is fine.

**Why:** The QA engineer asked for this on 2026-10-17; a UI test should prove what the user experiences, not what the
server stores. The rule is also in the repo's CLAUDE.md.

**How to apply:** when writing or changing a UI test, first look for the UI signal; fall back to a request check
only when none exists. Related: [[feedback-locators-no-text]].

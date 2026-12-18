---
name: feedback-test-titles-user-language
description: "Test titles must read as plain user behaviour (\"User can/cannot/sees ...\"), not technical descriptions"
metadata:
  type: feedback
---

Write every test title as what the user can do or sees: "User logs in successfully with valid credentials",
"User cannot save an item with an empty name", "Free user ...", "Logged-out user ...". Present tense, no "should",
no HTTP verbs/status codes unless they are the point; IDs stay in the comment above the test.

**Why:** The QA engineer wants reports readable by non-developers (PO, dev team); asked on 2026-10-16 and approved the
rewrite of all ~360 titles ("this is exactly what I meant").

**How to apply:** new tests follow this from the start; the rule is also in the repo's CLAUDE.md. Related:
[[feedback-locators-no-text]].

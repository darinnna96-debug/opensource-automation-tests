---
name: test-title-style-decision
description: The QA engineer chose to keep the current CLAUDE.md test-title style after comparing it with other naming styles; do not propose renaming
metadata:
  type: feedback
---

On 2026-12-17 the QA engineer compared our test titles ("User cannot log in with ... and sees ...", "Logged-out user
...") with other styles from 14 naming guides (plain fact, When...then, should...when, nested describe) and chose to
keep the current style.

**Why:** they decided the current CLAUDE.md style stays; the comparison is done.
**How to apply:** write new titles in the current CLAUDE.md style; do not suggest switching styles or renaming the
existing login titles unless they bring it up again.

Same day, the QA engineer asked to name the actor by role where only that role can act: the Admin tests and cases say
"Admin ..." (TC-ADM-001..020, 022, 023), not "User ..."; this is within the style (CLAUDE.md has the "Admin ..."
example now), not a style switch.

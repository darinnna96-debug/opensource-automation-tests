---
name: project-status-section
description: "Keep the \"Current status\" section at the top of .claude/qa-project-context.md up to date"
metadata:
  type: project
---

`.claude/qa-project-context.md` starts with a short "Current status" section: what is
done, what waits on the dev team, the next steps. Read it first in a new session and after a context
compaction. Update it (date, counts, open items) right after every finished task or decision, not only at
the end of a session, because compaction can happen at any time.

**Why:** the user asked (2026-10-07) for one file to fall back on when the context window is compacted.

Keep it to about 20 lines (the user confirmed that length): status and counts, what waits on the dev
team, small follow-ups. Dated entries go to the "Status log" right below it (newest first; split out on
2026-11-30 because the section had grown to about 250 lines). It also holds the next steps and the
new-computer note (`.claude/HANDOFF.md` was removed on 2026-12-18, the QA engineer's decision).

**How to apply:** treat it as the source of truth for "where are we"; facts about the app stay in the
other sections of the same file. Related: [[feedback-locators-no-text]].

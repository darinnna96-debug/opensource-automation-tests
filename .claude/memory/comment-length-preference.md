---
name: comment-length-preference
description: The QA engineer wants test comments as short as possible; file headers one sentence on one line
metadata:
  type: feedback
---

The QA engineer wants comments in tests as short as possible. Asked "what are these long comments" about a 7-line file
header and then asked for a one-sentence header; chose to apply it to all specs (2026-12-17). The header rule is
now in CLAUDE.md (one line: what the file tests, a data/safety note only when it matters, case ids; no basis).

**Why:** long headers and multi-line notes read as noise; traceability lives in the test-case documents.
**How to apply:** when writing or reviewing tests, prefer one short line over detail; leave out what the case id,
the test-case document or another comment already says. Related: [[test-title-style-decision]].

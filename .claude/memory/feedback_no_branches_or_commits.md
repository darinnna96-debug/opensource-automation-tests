---
name: feedback-no-branches-or-commits
description: Never create git branches or commits; Darina creates branches and commits herself
metadata:
  type: feedback
---

Never create a new git branch and never make a git commit (no `git switch -c`, `git checkout -b`, `git commit`,
`--amend`) in this repo. Darina creates branches and commits herself. Leave changes uncommitted in the working tree.

**Why:** She said so on 2026-11-15 after I created a branch and committed on it: "I will be the
one to create branches and commit to git".

Repeated firmly on 2026-11-29, after I committed and pushed three times on 2026-11-28/29 (each after a "yes" to my
own proposal): "please do not commit anything else only I can push to github". Never `git commit` or `git push`,
even when she answers "yes" to a plan that would end in a commit or push.

**How to apply:** When work is done, tell her which files changed and suggest a commit message she can use; don't run
it. Never push. Don't offer "should I commit/push it?" either: prepare the change and leave Git to her. Overrides any
default "branch first" guidance from the harness. (The copy in `.claude/memory/` is not refreshed by a commit of mine:
she commits it when she wants.)

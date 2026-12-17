# Session templates

Charters, the session flow, the session log, and the exploration document template. The rules and steps are in
`SKILL.md`.

## Charter

One sentence per part of the feature:

```
Explore <part of the feature>
  with <data, roles, conditions>
  to discover <what you want to learn>
```

Examples:

```
Explore creating an item
  with every way in (menu, button, empty state)
  to discover what each dialog shows and what the new item looks like

Explore renaming an item
  with empty, spaces-only, maximum and maximum + 1 characters, duplicate and special-character names
  to discover the rules, the exact error texts and what is saved

Explore the list of items
  with sorting, paging, filters and a reload
  to discover what is kept after a reload and what the columns show

Explore the login form
  with a logged-out browser
  to discover the field rules and messages (no real sign-in: never type a password)
```

## Session flow

```
Orient   Open the feature, note how you got there and what is on screen
Survey   Do the happy path once; record the elements, texts and result
Explore  Apply the heuristics; follow anything odd; repeat odd things to see how often they happen
Clean up Delete QA- data, run the clean-up check
Debrief  Mark each charter covered / partial / not explored; write the document
```

When something odd happens: stop, repeat it, change one thing (data, browser, reload, logged out), save a
screenshot, then decide: BUG, QUESTION, RISK or NOTE.

## Session log

```
| # | Action / input | What happened (exact texts in quotes) | Tag |
|---|---|---|---|
| 1 | Menu -> New item | Opens /items/new | NOTE |
| 2 | Rename to "   " -> SAVE | Field cleared, no message, dialog stays open | BUG |
| 3 | Delete, then look at the URL | Still ?id=<deleted id> | QUESTION |
```

Tags: **BUG** (clearly wrong, say why), **QUESTION** (intended?), **IDEA** (worth a test case), **RISK** (may
break or be hard to test), **NOTE** (useful fact).

## Exploration document template

`.claude/skills/explore-feature/explorations/<feature>.md`, screenshots in
`.claude/skills/explore-feature/explorations/<feature>/`:

```markdown
# Exploration: <Feature>

- Date: <YYYY-MM-DD>   Environment: <test environment URL>   Browser: Chromium
- Users: <main test user (saved session)>, logged out   Not explored: <e.g. second role - no saved session>
- Charters:
  1. Explore ... with ... to discover ...

## Summary
3-5 lines: what the feature does and the most important findings.

## How to get there
| Way in | URL | Notes (roles, logged-out behaviour) |

## Screens and elements
### <Screen name> (`<URL>`) - screenshot `<file>`
| Element | What it does | Locator (no visible text) | Notes |

## Flows
### <Flow name>
1. Step -> result (exact texts in quotes)

## Rules and limits
| Rule | Value | How it was seen |
(required fields, min/max length, allowed characters, defaults, what is kept after a reload)

## Messages
| When | Exact text | Where (toast, under the field, dialog) |

## Session log
| # | Action / input | What happened | Tag |

## Findings
- BUG: ... (steps, expected, actual, how often)
- QUESTION: ...
- RISK: ...
- IDEA: ...

## Coverage
| Charter | Covered / partial / not explored | Why |

## Data and clean-up
Created: ... Deleted: ... Clean-up check: <result>
```

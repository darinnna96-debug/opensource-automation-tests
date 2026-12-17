# Heuristics and the way to tests

Test ideas to apply while exploring a feature, and how a finding later becomes a test in this repo. Pick what fits
the feature; these are prompts, not a checklist.

## Is it a bug? (oracles)

Something is suspicious when it does not match:
- **Claims:** the product specification (if any, in `references/`), help pages, tooltips, dialog texts.
- **The product itself:** another screen doing the same thing differently (other dialogs, other error
  messages, the same value shown in two places).
- **History:** what `bug-reports.md` and `.claude/qa-project-context.md` say it did before.
- **User expectations:** a user would be confused, lose data, or get no feedback.
- **Standards:** accessibility basics (labels, one `<main>`, keyboard use), email, date and number formats.

## Boundaries

```
Text (names, search):   empty, only spaces, spaces around, 1 character, max, max + 1,
                        special characters (' " < > & /), emoji, very long text pasted
Numbers:                0, negative, min, min - 1, max, max + 1, decimals, very large values,
                        empty, letters in a number field
Lists (tables, panels): no items, one item, exactly one page, one page + 1, many
Names:                  the same name as an existing item (duplicate)
Dates:                  today, past, future, leap day, another time zone, the date format shown
```

## States

```
- Reload in the middle and after each change: what is kept?
- Back button after a change, after a delete, after logging out
- Open by a direct link (URL) instead of clicking through
- Two tabs on the same item; change it in one, look in the other
- Double click on save / run / delete
- What the page shows with no items (empty state)
```

## Errors

```
- Server error: answer a request with 500 via page.route (mocked; nothing real breaks)
- Lost connection: route.abort('internetdisconnected')
- Slow answer: delay the route; is there a spinner, is the button locked?
- Logged out: open the page without a session
- Not allowed: another role (only if its session exists), another user's item id
```

## "What if"

```
- The test environment is slow: does the page wait, or show stale data?
- The name contains quotes or is in another language?
- The user changes the sort and the filters, then edits: is everything kept?
- A panel or dialog stays open while the page changes underneath it?
- After a reload, are the figures fresh? (an app can show cached data with no message when a request fails)
- The screen is small (mobile width): is everything reachable?
```

Recording messages: toasts often close by themselves: catch them with a MutationObserver or read them right after
the action. A selector that finds nothing proves nothing: check it once on a known toast before writing "no toast".

## From a finding to a test (later step, not during exploration)

Exploration ends with the document. Writing test cases and tests is a separate step, done with the rules in
`CLAUDE.md`:
- Titles in user language ("User can ...", "User cannot ...", "User sees ..."); test IDs in comments.
- UI tests assert what the user sees: exact texts (`toHaveText`), URL, attributes; a request check only for what
  the UI cannot show (with a comment).
- Locators without visible text (the locators from the exploration document).
- A failing test means a possible bug: keep the correct expectation; `@known-bug` only after the dev team
  confirms the bug.
- Delete the test data and check it is gone.

---
name: feedback-locators-no-text
description: "UI locators must be CSS/XPath on attributes or component classes, never by visible text or accessible name"
metadata:
  type: feedback
---

Locate UI elements with CSS (`data-testid` if the app has it, attributes like name/type/href/role/aria-*, component
library classes such as MUI's `.MuiDialogActions-root .MuiButton-contained`) or XPath; never getByRole({name}),
getByText, getByLabel or aria-label text. Test data (the name of an item the test created) may anchor an XPath.

**Why:** The QA engineer says text/name locators break when the interface language changes. Generated ids (e.g. MUI's
":r21:") change on every render, so they are not usable either.

**How to apply:** visible text appears only as the expected value in assertions (toHaveText). Where no attribute
exists, use position and say so in a short comment. Recommend data-testid to the dev team for those elements.

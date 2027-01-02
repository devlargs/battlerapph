# Design

## Context

`npm run test` runs in CI on `main` and `staging`, so a failing test reaches every editor and tool. A Claude hook would only cover edits made by Claude.

## Decisions

- **Compare words, not source.** The date test renders each text page and hashes its visible text with whitespace collapsed, so styling and refactoring do not ask for a new date. The printed date and the contact form are left out of the text.
- **Store date and hash together.** The failure message says to set today's date and store the new pair. A test cannot stop someone from storing a new hash with the old date, but the pair makes that visible in review.
- **Read pages from the route files.** Every `.tsx` file under `src/routes` other than layouts is a page, so a new page is found without registering it anywhere.
- **Left-out pages carry a reason** in the test's list. An entry whose page no longer exists, or that is in the sitemap, also fails.

## Risks

- Small wording fixes also ask for a new date. That is accurate: the page did change.

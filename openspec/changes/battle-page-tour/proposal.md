# Proposal

## Why

First-time visitors to a battle page do not notice what they can do there: open watch mode, compare the two sides, vote on the decision and post a review. Most of it sits below the video, next to a long transcript.

## What Changes

- A short guided tour opens on the battle page. It dims the page and highlights one part at a time, in this order: Watch mode, Tale of the tape, The decision, Reviews.
- Each step says what the visitor can do there, and offers "Next" ("Done" on the last step), "Skip" and "Do not show this again".
- "Skip" closes the tour for the current visit. "Do not show this again", or finishing the tour, closes it for good in that browser.
- A part the battle does not have is left out of the tour.

Out of scope: the watch page, other pages, the mobile app, saving the choice to an account, and any tour library.

## Capabilities

### New Capabilities

- `battle-page-tour`: the guided tour of the battle page: its steps, when it opens and how it is dismissed.

### Modified Capabilities

None.

## Impact

`apps/web`: a new tour component, hook and placement helper, markers on four parts of the battle page, two browser storage names, `CLAUDE.md` and `CHANGELOG.md`. No data or dependency changes.

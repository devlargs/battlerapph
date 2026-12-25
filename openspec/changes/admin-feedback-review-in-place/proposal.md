# Proposal

## Why

Accepting or rejecting a feedback replaces the whole list with a loader and fetches it again, so the admin loses their place between items. Checking a queue of feedback should be one continuous pass.

## What Changes

- Accepting or rejecting a feedback, from the row or from its view, changes only that row: its status badge and buttons. The list is not fetched again and no loader shows.
- The reviewed row stays where it is, even under a status filter it no longer matches (Pending is the default). It leaves the list the next time the list is fetched: another page, sort or filter, or coming back later.
- Going to a later page after reviewing rows does not skip unreviewed items.

This changes two existing rules: an accepted item no longer leaves the Pending list at once, and a feedback review is an exception to "a list is fetched again when a filtered field changes".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: accepting from the list keeps the row in place; new requirement for reviewing in place.
- `admin-content-lists`: "Refreshing a list after an edit" excepts feedback reviews.

## Impact

- `apps/admin`: `src/api/feedbacks.ts`, `src/pages/Feedbacks`. No database, dependency or environment change.

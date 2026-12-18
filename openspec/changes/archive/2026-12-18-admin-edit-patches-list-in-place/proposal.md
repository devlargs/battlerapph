# Proposal

## Why

Saving an edit in an admin drawer reloads far more than the one record that changed. Every edit drawer jumps the list back to page 1, and the save hook invalidates every cached query of that entity, so the list (with its exact row count and side lookups such as emcee win/loss records, battle transcripts and feedback slugs) is fetched again from the database. A small edit, like fixing an emcee's Instagram, costs a full list reload and loses the admin's place in the list.

## What Changes

- Saving an edit updates the edited row in the list already on screen from the saved record the database returns, instead of fetching the whole list again.
- The list is fetched again only when the edit can change which rows the list shows or their order: the edited field is the one being searched, the column the list is sorted by, or a field the list is filtered by.
- Saving an edit keeps the list's page (today every edit drawer resets it to page 1). Creating a record still returns to page 1 so the new record shows.
- Other cached lists of the same entity (other pages, searches, filters) are marked out of date and fetched again only when they are next shown.
- Creating and deleting records keep reloading the list (the row count changes).
- Pages covered: Battles, Emcees, Events, Leagues, Locations, Founders, Reppin, Techniques, Users, plus the Feedbacks status change and the Contacts archive action.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: "Keeping list state after editing" now states that creating a record returns to page 1; a new requirement says saving an edit refreshes only the edited row unless the edit affects the list's search, sort or filters.

## Impact

- `apps/admin/src/api/*.ts`: update queries return the saved row; save hooks patch cached lists instead of invalidating the whole entity; a shared cache helper in `src/api/`.
- `apps/admin/src/pages/*/components/*FormDrawer.tsx`: no `setPage(1)` after an edit.
- Tests for the cache helper; `apps/admin/CHANGELOG.md`.
- No database, edge function, web or shared package changes.

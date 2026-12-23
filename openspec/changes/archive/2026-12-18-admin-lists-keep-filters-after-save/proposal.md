# Proposal

## Why

In the admin console, saving or closing an edit drawer clears the list's search, but the search box still shows the old text. After an admin searches for a battle, edits it and saves, the table jumps back to the full unfiltered list while the box still says they are searching. The same happens on every list page with a search box, and on Contacts and Feedbacks closing the detail modal also resets the page, sort order and status/archived filter.

## What Changes

- Closing or saving a drawer or modal on an admin list page keeps the list's search, page, sort order and filters as they were.
- Affected pages: Battles, Emcees, Leagues, Locations, Reppin, Techniques, Founders, Events, Users (search was cleared), and Contacts and Feedbacks (search, page, sort and filters were cleared).
- Closing the battle drawer no longer clears the Emcees page's search either (the battle drawer resets the emcee store to clear its emcee picker).
- Clearing filters still works the same way, through the "Clear Filters" button.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: add a requirement that closing or saving a drawer or modal keeps the list's search, page, sort order and filters.

## Impact

- `apps/admin/src/pages/*/store/*.ts`: the `reset*Store` functions stop resetting list state (search, page, sort, filters) and reset only the drawer/modal state.
- Tests in `apps/admin` for the store reset behaviour.
- `apps/admin/CHANGELOG.md`.
- No database, edge function, web or shared package changes.

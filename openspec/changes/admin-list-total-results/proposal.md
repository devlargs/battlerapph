# Proposal

## Why

Admin list pages show page numbers but not how many records match the current search and filters, so an admin cannot tell at a glance how big a result set is (for example, how many incomplete emcees are left).

## What Changes

- Every admin list page with numbered pagination shows "Total Results: X" directly below the pagination, where X is the number of records matching the current search and filters (not just the current page).
- The number updates whenever the search, filters or rows-per-page change, and reads "Total Results: 0" when nothing matches.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `admin-content-lists`: the "Paging lists" requirement gains the total-results count below the pagination.

## Impact

- `apps/admin`: the shared pagination control and the list tables that render it (battles, emcees, events, tournaments, leagues, locations, reppin, founders, techniques, verses, contacts, feedbacks). The count comes from the total the list queries already return; no query, database or dependency changes.

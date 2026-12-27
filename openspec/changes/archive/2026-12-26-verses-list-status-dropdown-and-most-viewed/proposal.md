# Proposal

## Why

Admins return to the Verses page to continue recent work, but it opens on the most viewed battles. The three status switches also take up most of the Advanced filters panel.

## What Changes

- The Verses page lists the most recently updated battles first by default, also while searching or filtering. This replaces most viewed first.
- The Empty, In Progress and Published switches become one "Status" dropdown in the Advanced filters panel where several can be picked.
- A "Most Viewed" switch in the panel orders the list by YouTube views, highest first.
- The Advanced filters button counts a dropdown with a selection as one filter.

Out of scope: other list pages, and the status and view values themselves.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the Verses list's default order, its status filter, and the new "Most Viewed" switch.
- `admin-content-lists`: the Advanced filters panel may hold multi-select dropdowns; the Verses example of a page default order changes.

## Impact

- `apps/admin`: the shared Advanced filters panel, the Verses page, table and store, their tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.

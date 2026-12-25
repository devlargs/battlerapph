# Proposal

## Why

Admins transcribe the battles people watch most first, but the Verses page neither shows views nor orders by them, so they have to look battles up on the Battles page.

## What Changes

- The Verses table gets a sortable "Youtube Views" column.
- The Verses page lists the most viewed battles first by default, also while searching or filtering. This replaces newest first (and name order while searching) on this page only.
- "Clear Filters" returns the page to that order; the default order alone does not count as a filter.

Out of scope: refreshing the stored view counts, and the default order of other lists.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: "Verses list" gains the views column and its default order.
- `admin-content-lists`: "Ordering lists" allows a page to define its own default order.

## Impact

- `apps/admin`: Verses table, page and store, their tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.

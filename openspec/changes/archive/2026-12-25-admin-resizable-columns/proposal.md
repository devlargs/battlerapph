# Proposal

## Why

Admin tables size their columns automatically, so a long description or a row of badges can squeeze the column an admin actually wants to read, and there is no way to give it more room. Admins should be able to set column widths themselves on every table.

## What Changes

- Every table in the admin console gets a resize handle on the right edge of each column header. Dragging it changes that column's width; the other columns keep theirs and the table scrolls sideways when it no longer fits.
- The handle can also be reached with the keyboard and moved with the arrow keys.
- Double-clicking a handle returns the table to automatic widths.
- Widths are remembered per table in the browser, so they survive a reload and paging, sorting or searching.
- Covers the shared list table (all list pages) and the featured battles table. No new dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: adds a requirement that table columns can be resized, reset and are remembered.

## Impact

- `apps/admin/src/components/Table` (shared table, new resize hook, handle and styles).
- `apps/admin/src/pages/Battles/components/FeaturedBattlesSection.tsx`.
- Browser `localStorage` gains one entry per resized table. No database, API or dependency change.

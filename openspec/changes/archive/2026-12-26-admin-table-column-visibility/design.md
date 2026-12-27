# Design

## Context

Every list page renders the shared `PaginatedTable`; `FeaturedBattlesSection.tsx` is the only hand-written table. Both use `useResizableColumns(storageKey, keys)`, which only accepts stored widths that cover every key it is given.

## Goals / Non-Goals

**Goals:**
- One implementation for both tables, with no change to the list pages.
- Hiding and resizing work together.

**Non-Goals:**
- Reordering columns.
- Syncing the choice between browsers or admins.
- Fetching less data when a column is hidden.

## Decisions

- **One hook, `useTableColumns(storageKey, columns)`**, wraps `useResizableColumns` and returns its result plus `isVisible(key)` and the `columnsMenu` element. A table that uses it cannot have one feature without the other.
- **Store the hidden columns, not the visible ones**, as a JSON array under `admin:hidden-columns:<table key>`, the same table key as the widths. A column the array does not name is shown. Unreadable values, unknown keys and an array that would hide everything are ignored; the entry is removed when nothing is hidden. Storage errors are ignored, as for widths.
- **Table key:** `PaginatedTable` derives it from all of its column accessors, hidden ones included, so hiding a column does not change the key. Every list has a distinct set today. Adding a column to a list in a later release starts that table's choices afresh, as it already does for widths.
- **Widths:** the resize hook gets the visible keys only, so the table's width is the sum of what is shown. The stored map keeps the hidden columns' widths. A column shown again on a resized table without a stored width (hidden before the first resize) gets 160 px; otherwise the whole map would be rejected and the admin's widths lost.
- **Control:** a Mantine `Popover` with `Checkbox`es, styled like the existing "Advanced filters" button (extra small, count badge, light variant while in use). It sits above the table's right corner rather than in `PageHeader`, because the header does not know the table's columns and a page can hold two tables. The Actions column can be hidden like any other.
- **Height:** the shared table's scroll area gives up the height of the button row so the pagination stays where it was.

## Risks / Trade-offs

- [An admin hides Actions and cannot find the buttons] → the badge shows that columns are hidden, and "Show all columns" is one click away.
- [The list is sorted by a column that is then hidden] → the order stays; showing the column again shows the arrow.

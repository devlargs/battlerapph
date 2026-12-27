# Proposal

## Why

Admin tables show every column all the time. The Battles table has eleven, so the ones an admin is working with are squeezed or pushed off screen by ones they never read. Admins should be able to choose which columns each table shows and have that choice stick.

## What Changes

- Every table in the admin console gets a **Columns** button above its top right corner. It opens a list of the table's columns with a checkbox each; unticking one hides it at once.
- The button shows how many columns are hidden, and **Show all columns** brings them back.
- At least one column always stays visible.
- The choice is remembered per table in the browser's local storage, so it survives going to another page and reloading.
- Covers the shared list table (all list pages) and the featured battles table. No new dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: adds a requirement that table columns can be hidden and shown, and that the choice is remembered.

## Impact

- `apps/admin/src/components/Table` (shared table, new column visibility hook and menu, small addition to the resize hook).
- `apps/admin/src/pages/Battles/components/FeaturedBattlesSection.tsx`.
- Browser `localStorage` gains one entry per table with hidden columns. No database, API or dependency change.

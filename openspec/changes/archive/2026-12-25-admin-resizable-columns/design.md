# Design

## Context

Thirteen list pages render the shared `PaginatedTable` (`apps/admin/src/components/Table/Table.tsx`); the featured battles table in `FeaturedBattlesSection.tsx` is the only hand-written Mantine `Table`. Both use the browser's automatic table layout. `@tanstack/react-table` is installed but unused by these tables.

## Goals / Non-Goals

**Goals:**
- One resize implementation used by both tables, with no change to the list pages' code.
- Smooth dragging on a 100-row page.

**Non-Goals:**
- Reordering or hiding columns.
- Syncing widths between browsers or admins.

## Decisions

- **A small hook (`useResizableColumns`) and a `ColumnResizeHandle` component next to the shared table**, rather than moving the tables onto `@tanstack/react-table`. The tables only need widths; adopting the library would rewrite every column definition for one feature.
- **Automatic layout until the first resize, fixed layout after.** On the first drag the hook measures every header cell, then the table switches to `table-layout: fixed` with an explicit width per column and a table width equal to their sum. Fixed widths are the only way a column keeps exactly the width the pointer gives it; measuring first means nothing jumps when the switch happens. A table whose columns sum to less than the page is simply narrower.
- **Drag writes widths straight to the DOM and commits to React state on release.** Re-rendering up to 100 rows of badges and buttons on every pointer move would stutter.
- **Pointer events with pointer capture** on the handle, so mouse, pen and touch share one path and the drag continues outside the header. The handle stops click propagation so a sortable header does not sort.
- **Storage:** `localStorage` under `admin:table-widths:<table key>`, a JSON map of column key to pixels. `PaginatedTable` derives its key from its column accessors (each list has a distinct set), so no list page needs a new prop; the featured battles table passes a fixed key. Stored widths are used only when they cover every current column, so a table whose columns changed falls back to automatic widths instead of a half-sized layout. Storage errors are ignored.
- **Handle:** `role="separator"`, vertical, focusable, labelled "Resize <column> column"; arrows move 16 px (64 px with Shift). It is an 8 px strip (16 px on touch screens) inside the header's right padding, showing a 2 px line in the primary colour on hover, focus and while dragging, built from Mantine's CSS variables.
- **Cells in a resized table clip overflow** so a narrowed column cannot paint over its neighbour; text still wraps.

## Risks / Trade-offs

- [Two lists with identical column accessors would share widths] → none do today; `PaginatedTable` accepts an optional explicit key for that case.
- [A narrowed Actions column clips its buttons] → it is the admin's choice and double-click restores automatic widths.

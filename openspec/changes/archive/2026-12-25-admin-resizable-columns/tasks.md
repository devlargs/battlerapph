# Tasks

## 1. Resizing

- [x] 1.1 `useResizableColumns` hook, `ColumnResizeHandle` and styles in `apps/admin/src/components/Table`; verify with unit tests for dragging, the 48 px floor, keyboard, reset and remembered widths
- [x] 1.2 Use them in `PaginatedTable`; verify the existing table tests pass and a new test shows dragging a sortable column's handle does not sort
- [x] 1.3 Use them in the featured battles table; verify with typecheck and in the browser

## 2. Finish

- [x] 2.1 Update `apps/admin/CLAUDE.md` and the changelog; verify in the browser that a list table resizes, scrolls sideways, resets and keeps widths after a reload, and that root tests and typecheck pass

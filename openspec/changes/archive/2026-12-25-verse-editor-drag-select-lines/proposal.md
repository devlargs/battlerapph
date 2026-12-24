# Proposal

## Why

In the verse editor a highlight started in a line's text is stuck in that line: dragging or scrolling down never reaches the lines below. Dragging from a row does not work either, although the editor tips promise "Drag to highlight lines", and no drag scrolls the list. Selecting a long verse means ticking it line by line.

## What Changes

- Dragging from anywhere on a line, its text included, into other lines selects every line in between.
- The list scrolls by itself while the drag is held near its top or bottom edge, and scrolling with the wheel during a drag extends the selection.
- Dragging inside one line's text still highlights words for a highlight reference.
- The blue drag rectangle is removed; the selected rows show the selection.

Out of scope: selecting part of one line together with part of another, touch dragging, and any other change in how rows look.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: lines can be selected by dragging over them.

## Impact

- `apps/admin`: the drag-select hook, the editor workspace, the line row. No database, website or dependency change.

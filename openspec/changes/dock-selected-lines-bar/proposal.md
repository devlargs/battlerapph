# Proposal

## Why

The selected-lines bar in the verse editor floats over the list and covers the
last line. Making it movable did not solve this: dragging it out of the way
feels slow and has to be done by hand. The bar should never cover a line.

## What Changes

- The bar gets its own strip at the bottom of the editor, under the list, so no
  line is ever behind it.
- The strip is always there, with a short hint while nothing is selected.
  Selecting a line therefore never resizes the list or pushes a line out of view.
- **Removed**: the drag handle, the arrow keys and double-click that moved the bar.

Out of scope: the actions in the bar, which stay the same.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the selected-lines bar is docked under the list instead of
  movable.

## Impact

- `apps/admin`: the verse editor workspace, its tests and changelog; the
  `useMovableBar` hook is deleted.
- No migration, dependency or environment variable.

# Proposal

## Why

In the verse editor, the bar for the selected lines (Create verse group, Set
speaker, Set round, Hide, delete) is fixed over the bottom of the list. With
the list scrolled to the end it covers the last line, and there is no way to
get it out of the way without clearing the selection.

## What Changes

- The selected-lines bar gets a drag handle and can be moved anywhere inside
  the editor, with the mouse, by touch or with the arrow keys.
- It stays where it was put while the editor is open, also when the selection
  is cleared and lines are selected again. Double-clicking the handle (or Home)
  puts it back at the bottom centre.
- It can never be moved, or left by a window resize, out of reach.

Out of scope: remembering the place after a reload, and moving the bar outside
the editor.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the selected-lines bar can be moved.

## Impact

- `apps/admin`: the verse editor workspace, one new hook, tests and changelog.
- No migration, dependency or environment variable.

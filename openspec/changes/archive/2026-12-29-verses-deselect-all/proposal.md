# Proposal

## Why

In the verse editor, the only way to clear a selection in one step is the Escape key, which nothing on the page mentions. Otherwise each line has to be unticked by hand, which is slow after dragging over many lines.

## What Changes

- The selected-lines bar gets a **Deselect all** button, first in the bar. It clears the whole selection, as Escape already does.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `verse-editing`: the selected-lines bar can clear the selection

## Impact

- `apps/admin`: `BlocksSyncEditorWorkspace` and its test, `CHANGELOG.md`
- No new dependency, environment variable or migration

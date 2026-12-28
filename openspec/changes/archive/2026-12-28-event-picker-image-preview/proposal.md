# Proposal

## Why

The event picker lists names only. Many events have similar names, so an admin adding battles cannot tell whether they picked the right one without opening the Events page to look at its poster.

## What Changes

- Every event in the picker's list shows a small picture beside its name, and the picked event shows its picture inside the field.
- Hovering a picture opens a large preview of it. The picture in the field also opens it on keyboard focus.
- Applies wherever the event picker is used: "Add multiple battles", the battle form and the verse editor's event reference.

Out of scope: pictures in the other pickers (emcees, leagues, locations).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: new requirement for event pictures in the event picker.

## Impact

`EventSelect` and the `Event` type in `apps/admin`, a new preview component with a CSS module, tests and the admin changelog. The small copies are already stored and already read by the events query. No schema or dependency changes.

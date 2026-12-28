# Proposal

## Why

In "Add multiple battles" the poster of the picked event is the lineup being typed in, but it shows only while the pointer rests on a tiny picture. An admin cannot read it and type at the same time.

## What Changes

- "Add multiple battles" shows the picked event's whole poster in the window, beside the lineup, for as long as the event is picked.
- The small picture inside the event field is left out in that window, since the whole poster is already there.

Out of scope: the battle form and the verse editor keep the small picture with its hover preview, and so does the picker's list everywhere, where no event is picked yet.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: a new requirement for the poster in "Add multiple battles"; the two event picker requirements no longer promise a picture in that window's field.

## Impact

`EventSelect` and `AddBattlesModal` in `apps/admin`, a new poster component with a CSS module, tests and the admin changelog. No schema or dependency changes.

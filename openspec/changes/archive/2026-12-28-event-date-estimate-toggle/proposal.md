# Proposal

## Why

Many old events have no confirmed date. Admins type the same sentence into the note of each one: "Event date is an estimate; no publicly available source fully confirms it."

## What Changes

- The event form gets a "Date is an estimate" switch between the calendar and the note. Turning it on adds that sentence to the note; turning it off takes it out. Other text in the note stays.
- The switch is on whenever the note holds the sentence, so events that already have it show it as on.

Out of scope: storing the estimate as its own field, and any change to the website, which already shows the note.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: a new requirement for the switch in the event form.

## Impact

`EventFormDrawer` in `apps/admin`, a small helper, tests and the admin changelog. No schema or dependency changes.

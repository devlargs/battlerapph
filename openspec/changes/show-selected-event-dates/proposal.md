# Proposal

## Why

When an admin updates an event, the Event Dates calendar opens on the current month instead of the event's month. The saved date is selected, but out of sight: an event of Apr 02, 2011 shows December 2026 with nothing marked.

## What Changes

- Admin: the calendar in the Update Event form opens on the month of the event's date, with that day marked.
- A new event, or one without a date, still opens on the current month.

Out of scope: how dates are stored, and the look of the calendar.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: which month the event form's calendar opens on.

## Impact

- `apps/admin`: the event form drawer. No new request, dependency or migration.

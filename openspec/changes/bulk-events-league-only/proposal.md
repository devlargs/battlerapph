# Proposal

## Why

The "Add multiple" window for events offers one location for the whole list, but the events of a league are often held at different venues. A shared location is rarely right and can put events at the wrong venue unnoticed.

## What Changes

- The top of the window offers only the league as a shared pick; the shared location is removed.
- Each event in the list takes its own location. It starts empty and stays required.
- The league still applies to every event, and one event can still have another league.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: only the league is shared by the events in "Add multiple"; the location is picked per event.

## Impact

- `apps/admin/src/pages/Events`: the window, its rows, its store and the draft helpers, with their tests.
- `apps/admin/CLAUDE.md` and `apps/admin/CHANGELOG.md`.
- No database, API or public website change.

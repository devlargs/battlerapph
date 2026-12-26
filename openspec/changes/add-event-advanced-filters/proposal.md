# Proposal

## Why

Events can now have a main event, but only 1 of 194 has one set. Admins have no way to list the rest, so they page through the whole table to find what to fill in.

## What Changes

- The admin Events page gets the Advanced filters panel other list pages have, with one switch:
  - **No main events yet**: events with no battle marked as the main event, including events with no battles.
- It combines with the search, the Complete filter and sorting, and Clear Filters turns it off.
- With the switch on, an empty list says no events match instead of asking for a first event.

Out of scope: a filter for events that have a main event, or for events with no battles.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: adds "No main event filter".

## Impact

- `apps/admin`: the event list query, the Events page, its store and table, tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.

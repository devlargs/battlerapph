# Proposal

## Why

An event saved under the wrong league can only be fixed by deleting and recreating it, which is not possible while it has battles. The lock exists only in the admin console: nothing in the database needs it, and battles, records and league pages all read the league through the event.

## What Changes

- The admin's event form offers **League** when updating an event, filled in with the current league and required, as when creating one.
- Under the field, the update form says that the event's battles move to the new league too.
- Creating an event no longer asks to confirm. The dialog's only purpose was to warn that the league could not be changed.

This reverses the current requirement "League fixed after creation".

Out of scope: a different league for a single battle, changing the league of several events at once, and changing the league of a tournament whose battles are in the event.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `event-management`: an event's league can be changed after creation, and creating an event no longer asks to confirm.

## Impact

- `apps/admin`: event form drawer, event store, events table and `LeagueSelect` (an optional description).
- No migration, website change, new dependency or environment variable. The event API already accepts a league on update.

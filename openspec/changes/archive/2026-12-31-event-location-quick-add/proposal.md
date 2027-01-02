# Proposal

## Why

Picking a venue for an event that is not in the database yet means leaving the Events page, creating the location on the Locations page and coming back, which throws away a half-filled event form or breaks the flow of Add multiple events.

## What Changes

- The Location field on the Events page (the event form and every row of Add multiple events) offers an "Add new location" choice at the bottom of its list. When the typed text matches no location, the choice names it ("Add "<text>" as a new location").
- Picking it opens a small New location window over the current form, with the name filled from the typed text, an address, a province (required) and an optional Google Maps link.
- Saving creates the location (not complete, phone and email "N/A", no map embed, no picture) and picks it in the Location field. Cancelling leaves the field as it was. The event form and its unsaved values stay open either way.
- The Locations page and its full form are unchanged; anything more (picture, embed, contact details, Complete) is filled there later.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `event-management`: the Location field of the event form and of Add multiple events can create a location in place.

## Impact

- `apps/admin/src/components/@lib/select/AsyncSelect` (optional create option), `LocationSelect` (wires it), a new quick location window under `components/`.
- Uses the existing `saveLocation` and location rules; no migration, no new dependency, no website change.

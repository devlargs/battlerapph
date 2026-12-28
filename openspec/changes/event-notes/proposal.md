# Proposal

## Why

Some battles and events have no exact date on record, but the event form requires one. Visitors then read an approximate date as fact. Admins need a place to say so, and visitors need to see it.

## What Changes

- Events get an optional note: plain text, up to 500 characters, line breaks kept.
- The admin's event form gets a **Note** field, for creating and updating. Clearing it removes the note.
- The event page shows the note with the event's facts, right under the date, venue and battle count. An event without a note shows nothing in its place.

Out of scope: notes on single battles, notes on event cards or battle pages, formatting or links inside a note, the mobile app, and making the date optional.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `event-management`: the event form offers an optional note.
- `event-pages`: the event page shows the note when there is one.

## Impact

- `supabase`: one migration (`events.note`, and `note` in `web_event_detail`) with a check in `tools/src/migration-checks/`.
- `packages/data`: `note` on the `EventDetail` type.
- `apps/admin`: event API, store, table and form drawer.
- `apps/web`: `EventDetail.tsx`.
- No new dependency or environment variable.

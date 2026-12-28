# Proposal

## Why

Visitors can sort battles and emcees by views but not events, and an event's page shows views per battle without a total. There is no way to see which event people watched the most.

## What Changes

- `/events` gets a "Most viewed" sort, next to newest, oldest, A → Z and Z → A.
- Under that sort each event card shows its views, so the order explains itself.
- The event page shows the event's views next to its date, venue and number of battles.
- An event's views are the YouTube views of all its battles added up, with every part of a split battle counted. The site does not count page visits.

Out of scope: the mobile app's sort options, the default sort, and year pages (they stay newest first).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: a new sort on the list, views on its cards, and a total on the event page.

## Impact

- `supabase`: a migration replacing `web_search_events` with the same signature, plus a migration check.
- `packages/data`: the `EventsSortOption` type, `EventHit.totalViews` and a helper that adds up battle views.
- `apps/web`: `Events.tsx`, `EventDetail.tsx`, `list-search-params.ts`.

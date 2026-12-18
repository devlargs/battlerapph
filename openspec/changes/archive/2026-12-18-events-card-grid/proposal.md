# Proposal

## Why

The public events list is a stack of narrow rows with a small thumbnail, so event posters, the strongest visual in the archive, barely show. The tournaments page already uses a poster wall; events should read the same way.

## What Changes

- `/events` shows events as a responsive grid of cards (2 columns on phones, 3 on tablets, 4 on desktops) instead of rows.
- Each card shows the event poster large (3:4), then the league, the name (linking to the event page), the date and, when known, a "Venue" link to the venue page.
- The loading state shows placeholder cards instead of placeholder rows.
- Search, league filter, sort, pagination, "Clear filters" and the page's SEO data are unchanged.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `event-pages`: the "Event cards" requirement now states the list is laid out as a grid of poster cards, and that a card links to its venue when the event has one.

## Impact

- `apps/web/src/components/Events.tsx` only. No data, query or schema changes.
- `apps/web/CHANGELOG.md` gets an `[Unreleased]` line.

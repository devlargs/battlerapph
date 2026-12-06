# Proposal

## Why

Issue #5: search crawlers find and rank pages through internal links, and the
server-rendered battle and event pages leave out obvious ones. A battle page
shows its league, event and emcees as plain text and uses a button for "All
battles"; an event page shows its venue as plain text.

## What Changes

- Battle page header: the league links to the event list filtered to that
  league, the event name links to the event page, the "All battles" back link
  is a real link, and the emcee names in the heading link to their profiles.
- Battle page "More from <event>" heading links to the event page.
- Event page: the venue under "Location" links to the venue page.
- All of these are real links in the server-rendered page and keep their
  current look (same text, colour, size; accent colour on hover).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: the header and "More from" requirements now say which
  parts are links.
- `event-pages`: the event page requirement now says the location links to
  the venue page.

## Impact

- `apps/web`: `components/BattleDetail.tsx`, `components/EventDetail.tsx`,
  the battle view model in `services/supabase/battles.ts` (`types.ts`), and a
  small pure helper in `lib/` with a test.
- No database, edge function or dependency changes; the battle detail RPC
  already returns the event slug, league id and venue slug.

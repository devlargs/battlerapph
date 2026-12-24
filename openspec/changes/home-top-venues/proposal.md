# Proposal

## Why

The home page's "Where it went down" band shows the first 8 venues alphabetically, so one-off venues like "88Fryer" and "Abracadabra Studios" fill it while the places that actually hosted the scene (B-Side with 44 events, TIU Theater with 20) never appear. The band should show the venues people know.

## What Changes

- The band lists the venues that held the most events, most first, ties broken by name.
- Only venues that held at least 2 events qualify; up to 8 are shown. The band is hidden when none qualify.
- Each tile shows how many events the venue held, next to its province.
- The kicker still counts every venue on file, and "All venues" still links to `/locations`.
- A new public database function returns the ranked venues with their event counts.

## Capabilities

### New Capabilities

### Modified Capabilities
- `home-page`: the venue preview is ranked by events held and limited to frequently used venues (the spec's "4 venues" is also corrected to the 8 the page shows).

## Impact

- `supabase/supabase/migrations`: new `web_top_locations(p_limit)` function, readable by anon; check in `tools/src/migration-checks/`.
- `packages/data`: query, query options and `LocationSummary` event count.
- `apps/web`: `Home.tsx` band and the home route's SSR prefetch; `apps/web/CHANGELOG.md`, `supabase/CHANGELOG.md`.

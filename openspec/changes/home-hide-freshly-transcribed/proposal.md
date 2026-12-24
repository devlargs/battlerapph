# Proposal

## Why

The owner wants the "Freshly transcribed" band taken off the website's home page for now. The `home-page` spec requires it, so the requirement has to go with it.

## What Changes

- The web home page no longer shows the "Freshly transcribed" band (its heading, "Bar-for-bar, timestamped" kicker, "All battles" link and the four battle tiles).
- The home page no longer fetches or server-prefetches the recently transcribed battles.
- The shared query (`recentBattlesQueryOptions`, `HOME_RECENT_LIMIT` in `@battlerapph/data`) stays, because the mobile app's home screen still uses it.
- The band can be brought back later from git history with a new change that re-adds the requirement.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: removes the "Freshly transcribed" requirement.

## Impact

- `apps/web/src/components/Home.tsx`, `apps/web/src/hooks/use-home-battles.ts`, `apps/web/src/routes/_app/index.tsx`, `apps/web/CHANGELOG.md`.
- No change to `packages/data`, `supabase/` or the mobile app.

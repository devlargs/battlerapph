# Proposal

## Why

The home page has a "Most referenced" band (emcees named most in other emcees' bars) that is fully built but commented out in the home page component. Its data already comes from Supabase (`web_reference_leaderboards`, the same source as `/stats`), so it is the cheapest homepage section to bring live. It is hidden today only because it was never switched back on after the move to Supabase, and the `home-page` spec does not describe it.

## What Changes

- Show a "Most referenced" band on the home page, between "The roster" and "Latest events", listing the top 6 emcees from the Emcees reference leaderboard with rank, name, an optional subtitle and the reference count.
- Each entry links to the emcee's page when the emcee has a slug; otherwise the name shows without a link.
- The band has a "Full leaderboards" link to `/stats`.
- The band is hidden when there are no referenced emcees or the leaderboard fails to load (it never blocks the rest of the page).
- The leaderboard is prefetched on the server with the rest of the home page so the band is in the first render.
- No database or permission changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: adds the "Most referenced" requirement.

## Impact

- `apps/web/src/components/Home.tsx` (un-comment section 7), `apps/web/src/routes/_app/index.tsx` (SSR prefetch), `apps/web/CHANGELOG.md`.
- Reads `referenceLeaderboardsQueryOptions` from `@battlerapph/data`; no change to `packages/data` or `supabase/`.
- One extra RPC call per home page load (already cached by TanStack Query and shared with `/stats`).

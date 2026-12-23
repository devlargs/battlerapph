# Design

## Context

Section 7 of `apps/web/src/components/Home.tsx` is commented out together with its `Quote` icon import, the `useReferenceLeaderboards` import and two lines that read `leaderboards.referencedEmcees`. The hook and `referenceLeaderboardsQueryOptions(limit)` already exist in `@battlerapph/data` and call the `web_reference_leaderboards(p_limit)` RPC, which `/stats` uses with its own limit.

## Goals / Non-Goals

**Goals:**
- Restore the band with real Supabase data and server-side prefetch.

**Non-Goals:**
- Changing how references are counted (owned by `reference-leaderboards`).
- Showing other leaderboard sections (events, lines…) on the home page.

## Decisions

- **Limit.** Call the leaderboard with limit 6 rather than the commented-out 8, since only 6 are shown; a separate query key from `/stats` is acceptable. Alternative: reuse `/stats`' limit of 20 to share the cache entry. Rejected because the RPC computes all seven sections, so a smaller limit is cheaper on every home load, and most visitors never open `/stats`.
- **Prefetch.** Add `prefetchForSsr(queryClient, referenceLeaderboardsQueryOptions(6))` to the home route loader's `Promise.all`. `prefetchForSsr` already swallows errors, which gives the "hidden on failure" behaviour.
- **Placement.** Keep the original position between "The roster" and "Latest events".

## Risks / Trade-offs

- The RPC aggregates highlights across all battles; if it is slow it adds to home page SSR time. Mitigation: measure with the dev stats page after enabling; if it is over ~300 ms, drop the SSR prefetch and let the band load on the client.

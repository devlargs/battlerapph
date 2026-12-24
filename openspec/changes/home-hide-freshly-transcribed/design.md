# Design

## Context

`Home.tsx` renders the band from `useHomeBattles().recentBattles`; the home route prefetches the same query for SSR. Web code has no comments, so the earlier "commented-out section" approach used for sections 7 and 10 does not fit new work.

## Goals / Non-Goals

**Goals:** remove the band and the now-unused web fetch so the page does no wasted work.

**Non-Goals:** changing the shared data package or the mobile app's home screen.

## Decisions

- **Delete rather than comment out.** The repo rule is no comments in web code, and git history keeps the old markup for a later restore.
- **Drop the recent query from `useHomeBattles` and the route prefetch.** Leaving it would make an extra request per visit, and a failure there would still flip the featured section into its error state.
- **Keep `recentBattlesQueryOptions` / `HOME_RECENT_LIMIT` in `@battlerapph/data`.** The mobile app imports them.

## Risks / Trade-offs

- [Unused helpers in Home.tsx after removal, e.g. `EmceeLinks`] → remove anything only the band used so typecheck/lint stay clean.

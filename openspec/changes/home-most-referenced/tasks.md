# Tasks

## 1. Website

- [ ] 1.1 In `apps/web/src/components/Home.tsx`, restore section 7: the `Quote` import, the `useReferenceLeaderboards` import, the hook call (limit 6), `referencedEmcees` (first 6) and the band markup; remove the "section 7" comments
- [ ] 1.2 In `apps/web/src/routes/_app/index.tsx`, prefetch `referenceLeaderboardsQueryOptions(6)` with `prefetchForSsr` alongside the other home queries
- [ ] 1.3 Check the band hides when `referencedEmcees` is empty and when the query errors (no error state shown)
- [ ] 1.4 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: the home page shows the emcees named most in other emcees' bars"

## 2. Verify

- [ ] 2.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 2.2 Open the home page in the dev server and confirm the band shows real emcees and links to their pages and to `/stats`

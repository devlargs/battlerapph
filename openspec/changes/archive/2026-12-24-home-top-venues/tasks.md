# Tasks

## 1. Database

- [x] 1.1 Add migration `web_top_locations(p_limit, p_min_events)`: venues with at least `p_min_events` events, ordered by event count desc then name, each with `eventCount`, plus `totalCount` of all venues; grant execute to anon, authenticated, service_role
- [x] 1.2 Add `tools/src/migration-checks/home-top-venues.mjs` checking order, tie-break, threshold, limit and `totalCount`; `npm run test` passes
- [x] 1.3 Apply the migration to the remote Supabase project; `supabase migration list` shows it applied

## 2. Data package

- [x] 2.1 Add `fetchTopLocations`, `topLocationsQueryOptions` and an `eventCount` field (`TopLocation` type) in `packages/data`; export them; typecheck passes

## 3. Website

- [x] 3.1 In `Home.tsx`, drive "Where it went down" from the new query: ranked tiles with province and "N events", kicker from `totalCount`, band hidden when empty
- [x] 3.2 Prefetch `topLocationsQueryOptions()` instead of `locationsQueryOptions()` in `apps/web/src/routes/_app/index.tsx`
- [x] 3.3 Add changelog lines to `apps/web/CHANGELOG.md` and `supabase/CHANGELOG.md`

## 4. Verify

- [x] 4.1 `npm run typecheck` and `npm run test` pass from the root
- [x] 4.2 Call `web_top_locations` on the remote project and confirm B-Side comes first

## Workflow follow-up

- Archive the change and commit to `staging`

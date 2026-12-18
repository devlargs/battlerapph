## 1. Sort by YouTube views

- [x] 1.1 Add `youtubeViews` to `BattleSortBy` in `apps/admin/src/api/battles.ts` and `apps/admin/src/pages/Battles/store/useBattle.ts`, and map it to `youtube_views` in `fetchBattles`'s order columns (verify: `npm run typecheck`)
- [x] 1.2 Mark the Youtube Views column in `BattlesTable.tsx` as `sortable` (verify: typecheck; header click sets `sortBy: 'youtubeViews'`, asc first)
- [x] 1.3 Check the ordering: there are no `fetchBattles` unit tests to extend (it would need a mocked Supabase client), so the typed column map is covered by typecheck and the `youtube_views.asc` order is checked with a live PostgREST query (verify: query returns rows)
- [x] 1.4 Add an `## [Unreleased]` line to `apps/admin/CHANGELOG.md` (verify: entry present)

## Workflow follow-up

- Archive the change after implementation and verification.
- Commit locally on `staging` (the user pushes).

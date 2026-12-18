## Why

Admins need to find battles whose YouTube views were never fetched (or whose videos have no views yet). The Battles page shows views but can only be sorted by name or date, so those battles are scattered across pages.

## What Changes

- The Youtube Views column on the admin Battles page becomes sortable. The first click lists the fewest views first (battles with 0 views on top), the second click lists the most views first, across all pages.
- Sorting by views keeps the other filters and search, and returns to page 1 like the other sortable columns.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the Battle list requirement adds sorting by YouTube views.

## Impact

- `apps/admin/src/api/battles.ts` (`BattleSortBy`, `fetchBattles` order columns), `apps/admin/src/pages/Battles/store/useBattle.ts` (`BattleSortBy`), `apps/admin/src/pages/Battles/components/BattlesTable.tsx` (column made sortable).
- No database change: `battles.youtube_views` is `not null default 0`, so every battle sorts.

# Tasks

## 1. Admin data

- [x] 1.1 Select `date` in the battle list's event embed and expose it on `Battle.event`
- [x] 1.2 Add a `date` sort key to `fetchBattles` ordering by `event(date)`, nulls last, with an `id` tie-breaker

## 2. Admin table

- [x] 2.1 Add a sortable Date column to `BattlesTable` (N/A when the event has no date) and the `date` key to the store's `BattleSortBy`

## 3. Verify

- [x] 3.1 Run `npm run typecheck` and `npm run test` from the root
- [x] 3.2 Check the ordering against the live project in both directions

## Workflow follow-up

- Archive the change once verified

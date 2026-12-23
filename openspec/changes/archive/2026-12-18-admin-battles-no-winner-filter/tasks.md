# Tasks

## 1. Filter

- [x] 1.1 Add `noWinner` to `BattleListParams` and apply the anti-join plus `promo = false` in `fetchBattles`; verify with a live read that the filtered rows are all non-promo with no winners
- [x] 1.2 Add `noWinnerFilter` to the battle store, a "No winner yet" `Switch` in the Battles page header (resets page, counts in `hasFilters`, cleared by Clear filters) and pass it from `BattlesTable`; verify with `npx turbo run typecheck test --filter=battlerapph-admin`
- [x] 1.3 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## Workflow follow-up

- Archive the change once verified.

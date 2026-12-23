# Tasks

## 1. Database

- [x] 1.1 Add migration `20261218000500_edit_battle_promo.sql`: replace `save_battle` so a part takes its main battle's promo, judging is cleared when a battle becomes promo, and a main battle's parts get its promo (judging cleared when they become promo); align existing parts' promo once
- [x] 1.2 Add `tools/src/migration-checks/edit-battle-promo.mjs` covering: promo on clears winners and judging and drops the battle from `battle_records`; promo off without winners fails `battle_winner_count`; parts follow the main battle; linking a part takes the main's promo. Verify with `npm run test`
- [x] 1.3 Add an `## [Unreleased]` line to `supabase/CHANGELOG.md`

## 2. Admin console

- [x] 2.1 Show the Promo switch in `BattleFormDrawer` when updating (hidden for parts), with a description that turning it on clears winners and judging; verify with a vitest for the drawer and `npm run typecheck`
- [x] 2.2 Add an `## [Unreleased]` line to `apps/admin/CHANGELOG.md`

## 3. Release

- [x] 3.1 Apply the migration to the remote Supabase project and confirm `save_battle` is replaced
- [x] 3.2 `npm run test` and `npm run typecheck` pass from the root for every package this change touches (the `@battlerapph/data` getLineProgress failure predates it)

## Workflow follow-up

- Archive the change and commit to `staging`.

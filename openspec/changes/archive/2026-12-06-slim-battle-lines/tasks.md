# Tasks

## 1. Migration

- [x] 1.1 Add `<ts>_slim_battle_lines.sql`: drop `battle_lines_uid_idx`, create the expression GIN index, `create or replace` `web_search_battles` and `web_search_lines` on the expression (`security definer`), drop `battle_lines_search_idx` and the `search` column. Verify that `npm run test -w battlerapph-tools` replays it.
- [x] 1.2 Add `tools/src/migration-checks/battle-lines-storage.mjs`: the uid index and `search` column are gone, the expression index exists, prefix verse search and `web_find_line` still work, and the annotation guard still accepts a real uid. Verify that it fails before 1.1 and passes after.
- [x] 1.3 Update the verses note in `supabase/CLAUDE.md` and add an `[Unreleased]` entry to `supabase/CHANGELOG.md`.

## 2. Hosted project

- [x] 2.1 Push the migration, run `vacuum full analyze public.battle_lines`, and verify that `pg_database_size` and the `battle_lines` sizes dropped.
- [x] 2.2 Re-time the verse searches against the baseline and check `EXPLAIN` uses the expression index.
- [x] 2.3 Run `npm run test`, `npm run typecheck`, `npm run lint` and `npm run build` from the root. Verify that all pass.

## Workflow follow-up

- Archive the change, commit to `staging` with `, fixes #13`, and comment the before and after numbers on the issue.

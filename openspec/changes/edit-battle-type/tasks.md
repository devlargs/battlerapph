# Tasks

## 1. Database

- [x] 1.1 Add a migration replacing `save_battle` so a format change drops judging and fails with `tournament_battle_type` for a battle bound to a tournament match; add a check in `tools/src/migration-checks/` covering format change (judging cleared), bound battle refused and same-format save keeping judging; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Apply the migration to the remote Supabase project and verify it is listed as applied
- [x] 1.3 Add a `## [Unreleased]` line to `supabase/CHANGELOG.md`

## 2. Admin form

- [x] 2.1 Show the Battle Type picker on the update form with the current format and a warning that changing it clears the judging; verify with a `BattleFormDrawer` test and `npm run typecheck`
- [x] 2.2 Add a `## [Unreleased]` line to `apps/admin/CHANGELOG.md`

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root and confirm both pass

## Workflow follow-up

- Archive the change once implemented and verified.

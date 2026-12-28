# Tasks

## 1. Database

- [ ] 1.1 Add a migration replacing `save_battle_verses` so a Published battle with lines stays Published; verify with a new check in `tools/src/migration-checks/` covering Empty, In Progress, Published and no lines
- [ ] 1.2 Update `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`; verify they describe the new rule
- [ ] 1.3 Apply the migration to the hosted project; verify the deployed function holds the new rule

## 2. Admin

- [ ] 2.1 Keep Published in `updateBattleFlags` when a verse is saved without a status; verify with a unit test
- [ ] 2.2 Add the line to `apps/admin/CHANGELOG.md`; verify it is under Unreleased

## 3. Whole-repo checks

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

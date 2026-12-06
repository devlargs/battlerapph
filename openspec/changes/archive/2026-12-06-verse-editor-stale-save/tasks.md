# Tasks

## 1. Database

- [x] 1.1 Add migration: `battles.verses_revision`, select grant, replace `save_battle_verses` with `p_expected_revision` and `battle_verses_stale`; verify with a migration check (bump, stale rejection leaves data unchanged, null skips the check, non-admin still `battle_not_found`, column readable by anon) passing in `npm run test -w battlerapph-tools`
- [x] 1.2 Apply the migration to the remote project and verify the column and function signature exist there

## 2. Admin data layer

- [x] 2.1 Add `verses_revision` to `src/types/database.ts`, `versesRevision` to `BattleVerses`, `expectedRevision` to the save input/args, return the new revision from `saveBattleVerses`; map `battle_verses_stale` in `handleApiError`; verify with typecheck and a verse-normalization test for `p_expected_revision`

## 3. Editor

- [x] 3.1 Store `revision` in the editor cache and add `pickEditorSource`; verify with a unit test covering no cache, matching revision and mismatched revision (entry cleared)
- [x] 3.2 In `BattleVersesPage`, hydrate only after a fresh fetch, use `pickEditorSource`, write the cache only after a real edit, track the base revision and send it on save; verify with a page test (real page, mocked API and workspace) covering open-without-edit, restore, outside change and consecutive saves; checking it in the running app needs an admin login
- [x] 3.3 Send the loaded revision from `VerseLinesModal`; verify with typecheck
- [x] 3.4 Add an `## [Unreleased]` line to `apps/admin/CHANGELOG.md` and `supabase/CHANGELOG.md`; run admin `npm run test`, root `npm run test` and `npm run typecheck`

## Workflow follow-up

- Archive the change once verified.
- Commit to `staging` locally with `fixes #21`.

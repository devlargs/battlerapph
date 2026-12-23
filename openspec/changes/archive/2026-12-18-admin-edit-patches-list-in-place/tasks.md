# Tasks

## 1. Cache helper

- [x] 1.1 Add `src/api/listCache.ts` with `applySavedRecord(entityKey, record, listDependsOn)` (patch in place when unaffected, refetch the list when an affecting field changed, mark lists without the row stale, invalidate non-list queries); verify with a vitest test covering the three list cases

## 2. Entities

- [x] 2.1 Emcees, Founders, Reppins, Techniques: updates return the saved row; save hooks call `applySavedRecord` for edits and keep invalidating for creates; verify with `npm run typecheck -w battlerapph-admin`
- [x] 2.2 Events, Leagues (after `set_league_founders`), Locations: same, selecting the list's embeds; verify typecheck
- [x] 2.3 Battles (`fetchBattle` after `save_battle` on edits), Users (`useUpdateUser`), Feedbacks status, Contacts archive: same; verify typecheck
- [x] 2.4 Remove `setPage(1)` from the edit branch of every form drawer; verify by grepping that only create branches set page 1
- [x] 2.5 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; every package passes except `@battlerapph/data`, which already failed on staging before this change (`line-progress.test.ts` imports a missing `getLineProgress`)

## Workflow follow-up

- Archive the change once implemented and verified, then commit to `staging`.

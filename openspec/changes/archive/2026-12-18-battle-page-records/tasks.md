# Tasks

## 1. Database

- [x] 1.1 Add a migration replacing `web_battle_detail`: one-on-one `wins`/`losses` per emcee and the `teams` field. Add `tools/src/migration-checks/battle-page-records.mjs` covering a 1v1 record that ignores a 2v2, a pair's team record, opposite-side battles not counting, and `teams` null without a result. Verify: `npm run test -w battlerapph-tools`.
- [x] 1.2 Apply the migration to the remote Supabase project. Verify: `supabase migration list` shows it applied.

## 2. Shared data

- [x] 2.1 Add `teams` to `BattleDetail` and `battleEmceeGroups` to `packages/data` with tests for each format. Verify: `npm run test -w @battlerapph/data`.

## 3. Apps

- [x] 3.1 Web battle page: render groups as Head to head (two groups, sides stacked with one team record) or an "Emcees" grid, with the group's record label. Verify: `npm run test -w webapp` and typecheck.
- [x] 3.2 Mobile battle tab: show the group record instead of the overall record. Verify: mobile typecheck.
- [x] 3.3 Trim `battle-page-team-matchups`: drop task 1.2 and its Emcee cards delta (now here). Verify: `openspec validate battle-page-team-matchups`.

## 4. Finish

- [x] 4.1 Add CHANGELOG lines (web, mobile if it has one, supabase), then root `npm run test` and `npm run typecheck`.

## Workflow follow-up

- Archive the change and commit to `staging` locally.

# Tasks

## 1. Database

- [x] 1.1 Add a migration that recreates `save_battle_judging` with the comment, vote-count, distinct-vote, battler, duplicate-judge and judge-existence checks, each raising its own `battle_judging_*` key; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Update `tools/src/migration-checks/admin.mjs`: valid entries in the existing checks get a comment and the right number of votes, and there is one rejecting check per new key, including an empty `<p></p>` comment and two votes for the same emcee; verify with `npm run test`
- [x] 1.3 Write a read-only SQL query listing battles whose stored judging breaks the new rules, and put it in the change's design notes or the supabase CLAUDE.md; verify it runs against the PGlite replay
- [x] 1.4 Add a `fix:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Admin console

- [x] 2.1 Map `battle_judging_content`, `battle_judging_vote_count`, `battle_judging_battler`, `battle_judging_duplicate` and `battle_judging_unknown_judge` in `apps/admin/src/utils/handleApiError.ts` to the console's existing sentences, with a unit test per key; verify with `npm run vitest -w battlerapph-admin`
- [x] 2.2 Add a `fix:` line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 3. Verify

- [x] 3.1 Run `npm run typecheck` and `npm run test` from the root; both pass

## Workflow follow-up

- Run the audit query on production and fix flagged battles before `npx supabase db push`.

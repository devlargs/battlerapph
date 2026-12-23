# Tasks

## 1. Database

- [ ] 1.1 Add a migration with `public.battle_votes`, the composite participant foreign key, the no-rumble trigger, the `(battle_id, emcee_id)` index, own-row RLS and `web_battle_votes(p_battle)` granted to `anon, authenticated`
- [ ] 1.2 Add `tools/src/migration-checks/battle-votes.mjs`: vote, change, clear; outsider and rumble votes refused; anon insert refused; a user reads only their own rows; tally counts and `mine`; account deletion removes the vote
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared data package

- [ ] 2.1 Add `fetchBattleVotes`, `castBattleVote`, `clearBattleVote`, `battleVotesQueryOptions` and the `BattleVotes` type in `packages/data`, exported from the index, with a mapping test

## 3. Website

- [ ] 3.0 Move the sign-in dialog's open state from `AppShell.tsx` into `store/useAuthStore.ts` (`openAuthDialog`, `closeAuthDialog`) and use it from the nav button (skip if another change already did)
- [ ] 3.1 Add `use-battle-votes` (query plus optimistic cast/clear mutations) and prefetch the tally in the battle route loader
- [ ] 3.2 Replace the local vote state in `BattleDetail.tsx` with the hook; open the sign-in dialog for signed-out presses; remove the "this device only" note
- [ ] 3.3 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: community votes on a battle are now saved to your account and counted for everyone"

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Against the remote project: vote signed in, reload, change, clear; confirm a signed-out visitor sees the totals and gets the sign-in dialog

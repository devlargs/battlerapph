# Tasks

## 1. Database

- [ ] 1.1 Add a migration with `public.battle_votes`, `web_battle_votes(p_battle)` for everyone and `set_battle_vote(p_battle, p_emcee)` for signed-in users
- [ ] 1.2 Add `tools/src/migration-checks/battle-votes.mjs`: vote, vote again, change, clear; outsider, team battle and anon votes refused; no direct table access; counts and `mine`; votes survive an admin save; account deletion removes the vote
- [ ] 1.3 Add a line to `supabase/CHANGELOG.md` and the table to `supabase/CLAUDE.md`
- [ ] 1.4 Apply the migration to the remote project

## 2. Shared data package

- [ ] 2.1 Add `fetchBattleVotes`, `setBattleVote`, `battleVotesQueryOptions`, `votesAfter` and the `BattleVotes` type, with tests

## 3. Website

- [ ] 3.1 Add `use-battle-votes` and `CommunityVotes`, with loading, error, saving and voted states
- [ ] 3.2 Replace the local vote state in `BattleDetail.tsx`; Community tab only for two emcees
- [ ] 3.3 Show a judge who is not an emcee without a link
- [ ] 3.4 Add lines to `apps/web/CHANGELOG.md`

## 4. Verify

- [ ] 4.1 `npm run typecheck` and `npm run test` from the root pass
- [ ] 4.2 Against the remote project: vote, vote again, change, clear and read as a signed-out visitor

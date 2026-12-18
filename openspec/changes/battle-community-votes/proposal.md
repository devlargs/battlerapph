# Proposal

## Why

The battle page's "Community" verdict tab lets a visitor vote for one corner, but the vote lives only in the page's memory: it starts at 0–0 for everyone, resets on reload and nobody else sees it. The page even says "Voting is not yet connected to an account". There is no votes table in Supabase.

## What Changes

- New `battle_votes` table: one vote per signed-in user per battle, for one of the battle's emcees. A user can change or take back their vote.
- New `web_battle_votes(battle)` read that returns the vote count for each emcee and, for a signed-in caller, which emcee they voted for.
- The Community tab shows the real totals and split bar, highlights the caller's own pick, and saves the vote to their account.
- Signed-out visitors see the totals; pressing a vote button opens the sign-in dialog instead of counting a vote.
- Removes the "kept on this device only and resets when you reload" note.
- **Not included:** voting per round, anonymous voting, or showing who voted.

## Capabilities

### New Capabilities

- `battle-community-votes`: who may vote, what is stored and what the public tally shows.

### Modified Capabilities

- `battle-detail`: adds the Community verdict tab requirement (today only the judges' tab is specified).

## Impact

- `supabase/`: one migration (table, RLS, participant check, `web_battle_votes`), `tools/src/migration-checks/battle-votes.mjs`, `supabase/CHANGELOG.md`.
- `packages/data`: `fetchBattleVotes`, `castBattleVote`, `clearBattleVote`, query options and types.
- `apps/web`: `BattleDetail.tsx`, a `use-battle-votes` hook, battle route prefetch, `CHANGELOG.md`.
- Account deletion already cascades from `profiles`; the new rows go with it.

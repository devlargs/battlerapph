# Proposal

## Why

The battle page's "Community" verdict tab lets a visitor vote for one corner, but the vote lives only in the page's memory: it starts at 0–0 for everyone, resets on reload and nobody else sees it. The page even says "Voting is not yet connected to an account". There is no votes table in Supabase.

The Judges tab does read Supabase, but a judge who is not an emcee links to an emcee page that does not exist.

## What Changes

- New `battle_votes` table: one vote per signed-in user per battle, for one of the battle's emcees. A user can change or take back their vote, and can never be counted twice.
- New `web_battle_votes(p_battle)` read that returns the vote count for each emcee and, for a signed-in caller, which emcee they voted for.
- New `set_battle_vote(p_battle, p_emcee)` write, the only way to store, change or clear a vote.
- The Community tab shows the real totals and split bar, marks the caller's own pick, and saves the vote to their account.
- Signed-out visitors see the totals; pressing a corner opens the sign-in dialog instead of counting a vote.
- Removes the "kept on this device only and resets when you reload" note.
- The Community tab is offered only for battles with exactly two emcees (the rule `battle-page-team-matchups` proposes); other battles show the judges alone.
- A judge who is not an emcee is shown as plain text, not as a broken link.
- **Not included:** voting per round, anonymous voting, showing who voted, or the mobile app's screen.

## Capabilities

### New Capabilities

- `battle-community-votes`: who may vote, what is stored and what the public tally shows.

### Modified Capabilities

- `battle-detail`: adds the Community verdict tab requirement and says how each kind of judge is shown.

## Impact

- `supabase/`: one migration, `tools/src/migration-checks/battle-votes.mjs`, `supabase/CHANGELOG.md`, `supabase/CLAUDE.md`.
- `packages/data`: `fetchBattleVotes`, `setBattleVote`, query options and types.
- `apps/web`: `BattleDetail.tsx`, a `CommunityVotes` component, a `use-battle-votes` hook, `CHANGELOG.md`.
- Account deletion already cascades from `profiles`; the new rows go with it.

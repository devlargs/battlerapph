# Tasks

## 1. Database

- [ ] 1.1 Add a migration with `public.battle_scorecards`, the rounds validation function and check, own-row RLS and grants to `authenticated`
- [ ] 1.2 Add `tools/src/migration-checks/battle-scorecards.mjs`: owner can save, read, replace and delete; another user reads nothing and cannot write; anon refused; 281-character note and 21 rounds refused; battle and account deletion remove cards
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared data package

- [ ] 2.1 Add `fetchBattleScorecard`, `saveBattleScorecard`, `deleteBattleScorecard`, `battleScorecardQueryOptions` and the `ScorecardRound` type in `packages/data`
- [ ] 2.2 Add `scorecardVerdict(rounds, corner1Id, corner2Id)` with tests (wins, tie, empty)

## 3. Website

- [ ] 3.0 Reuse the sign-in dialog store from `battle-community-votes` (add it if not there yet)
- [ ] 3.1 Add `use-battle-scorecard`: account card when signed in (debounced save, flush on `pagehide`, empty card deletes), browser card when signed out, move-on-sign-in rule
- [ ] 3.2 Replace the local scorecard state in `BattleDetail.tsx`; show "Saving…/Saved", "Clear card", the sign-in prompt for signed-out visitors and the new tie wording
- [ ] 3.3 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: your round-by-round scorecard is saved to your account"

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Against the remote project: score signed in, reload, open on another browser; score signed out, sign in, confirm the card moves

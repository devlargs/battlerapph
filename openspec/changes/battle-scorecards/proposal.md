# Proposal

## Why

The battle page's "Your scorecard" lets a visitor pick a winner and write a note for each round, then shows "X takes it 2–1 on your card". It is labelled "This device only", but it is not even kept on the device: it lives in page memory and is lost on reload or when opening another battle. There is no scorecards table in Supabase.

## What Changes

- New `battle_scorecards` table: one private card per signed-in user per battle, holding a winner and an optional note for each round.
- Signed-in visitors' cards save to their account automatically and come back on any device.
- Signed-out visitors can still fill in a card; it is kept in this browser, and a "Sign in to keep your card" prompt is shown. On sign-in, a browser card for a battle the account has no card for is moved to the account.
- A "Clear card" control removes the card.
- **Not included:** sharing a card publicly, comparing cards with others, or feeding cards into the community tally.

## Capabilities

### New Capabilities

- `battle-scorecards`: what a card holds, who can read and write it, and limits.

### Modified Capabilities

- `battle-detail`: adds the "Your scorecard" requirement.

## Impact

- `supabase/`: one migration (table, own-row RLS, checks), `tools/src/migration-checks/battle-scorecards.mjs`, `supabase/CHANGELOG.md`.
- `packages/data`: scorecard query, upsert, delete, query options, the round-result type and a pure `scorecardVerdict` helper.
- `apps/web`: `BattleDetail.tsx`, a `use-battle-scorecard` hook, `CHANGELOG.md`.
- Depends on the sign-in dialog store from `battle-community-votes` (or adds it if that has not landed).

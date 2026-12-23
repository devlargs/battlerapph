# Design

## Context

`BattleDetail.tsx` holds `roundWinners` and `roundNotes` as `{ [round]: string }` in `useState`, defaulting to rounds 1–3 when the battle has no round list (`battle.rounds`). The verdict line is computed inline and favours corner 1 on a tie. Local persistence for the watch page already exists in `hooks/watch/use-watch-storage.ts` (SSR-safe localStorage).

## Goals / Non-Goals

**Goals:** cards that survive reloads and devices for signed-in users; a usable card for signed-out visitors without data loss on sign-in.

**Non-Goals:** public or shared cards, aggregate "community card", editing history.

## Decisions

- **Schema.** `public.battle_scorecards (battle_id text references battles on delete cascade, user_id uuid default auth.uid() references profiles on delete cascade, rounds jsonb not null, created_at, updated_at, primary key (battle_id, user_id))`. `rounds` is an array of `{ round: int 1..20, winner: emceeId | null, note: text <= 280 }`, at most 20 entries, validated by a `check` using a small immutable SQL function. Winner ids are not foreign-keyed (jsonb); a winner who is no longer in the battle is shown as unpicked.
- **RLS.** Select, insert, update, delete only where `user_id = auth.uid()`. No public read and no admin read.
- **Saving.** Debounced upsert (about 800 ms after the last change) on `(battle_id, user_id)`; a small "Saved" / "Saving…" label replaces "This device only". An empty card (no winner, no note) deletes the row instead of storing it.
- **Signed-out.** The card is kept with `use-watch-storage` under `scorecard:<battleId>`. On sign-in, if the account has no card for that battle, the browser card is upserted and the local copy removed; if the account already has one, the account's card wins and the local copy is removed.
- **Verdict.** Move the tally into `scorecardVerdict(rounds, corner1Id, corner2Id)` in `packages/data` so the mobile app shares it; a tie reads "Even on your card" instead of favouring corner 1.
- **SSR.** Not prefetched (needs the session); the card fills in after hydration.

## Risks / Trade-offs

- A row per user per battle scored: small rows, bounded by battles × users who score; acceptable.
- Debounced saves can be lost if the tab closes within the debounce window; flush on `pagehide`.

# Design

## Context

The profile loads the emcee's full battle list (`web_emcee_battles`), which already lists each battle once (parts merged) with `type`, `promo`, `winners` and `event.league`. The career strip's record comes from `emcee_records` (FlipTop 1v1 only, via `battle_records`: no promo, no parts, only battles with a recorded winner).

## Goals / Non-Goals

**Goals:** per-format records plus Overall, filterable by league, matching `battle_records` counting rules.

**Non-Goals:** changing the career strip record; new SQL; formats that the schema does not have (there is no 2v1 type; the `battle_type` enum is 1v1, 2v2, 3v3, 5v5, Royal Rumble).

## Decisions

- **Derive on the client from the already-loaded battle list** rather than a new `web_*` function. The data is already on the page and the league filter is instant with no round trip. Alternative: a SQL function grouping `battle_records` by type and league; rejected as an extra request and migration for data already present.
- **Pure helper in `@battlerapph/data`** (`emceeFormatRecords(battles, emceeId, leagueId?)`) next to `emceeBattleOutcome`, so the mobile app reuses the same rules. It returns `{ overall, formats }` with formats in `BATTLE_TYPES` order, only those with counted battles. Unknown/legacy types are grouped under their label after the known ones.
- **League filter keyed by league id** (falls back to "unknown" for battles without a league), separate state from the battle history filter.
- **UI**: a section in the main column above Battle history, using the existing `section-head`, select and `rows` styles; each row shows format label, W–L, win rate with a thin meter like the career strip.

## Risks / Trade-offs

- [Counting drifts from `battle_records`] → helper mirrors its rules (no promo, recorded winner required) and tests cover them.

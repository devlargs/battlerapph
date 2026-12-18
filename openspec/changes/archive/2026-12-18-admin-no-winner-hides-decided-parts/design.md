# Design

## Context

`fetchBattles` already filters "No winner yet" with an anti-join: an extra `winner_links:battle_emcees(battle_id)` embed filtered to `is_winner = true`, then `winner_links is null`. Parts point to their main battle through `battles.part_of`.

## Goals / Non-Goals

**Goals:** hide parts of decided main battles in the same single request.

**Non-Goals:** no migration, view or RPC; no change to the public site.

## Decisions

- Add a second anti-join on the to-one embed `main:part_of(id, main_winners:battle_emcees!inner(battle_id))`, filtered with `main.main_winners.is_winner = true` and `main is null`. The `!inner` makes `main` null when the main battle has no winner, and it is null for battles that are not parts, so `main is null` keeps exactly the rows we want. Embedding by the column name (`part_of`) picks the many-to-one direction; the `battles!part_of` hint resolves to the reverse one-to-many direction instead. Checked against the live project: Dello vs Batas pt. 2 is hidden, Batas vs Fuego pt. 2 (main has no winner) stays.
- Alternative: a generated "effective winner" column or a view. Rejected: needs a migration for a filter that PostgREST can already express.

## Risks / Trade-offs

- [A cached "No winner yet" list keeps showing a part right after its main battle's winner is set] → the main battle is on that list and its `winners` change, so `applySavedRecord` refetches the whole list, which drops the part.

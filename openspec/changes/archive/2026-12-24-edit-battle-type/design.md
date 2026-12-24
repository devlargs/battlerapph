# Design

## Context

`save_battle` (latest in `20261218000500_edit_battle_promo.sql`) already merges a sent `type` into the stored battle and checks emcee and winner counts against `battle_type_shape(type)`. The admin form already sends `type` when it changes (`toBattleInput`); it only hides the picker on update. Judging is stored on `battles.judging` and `save_battle_judging` requires each judge to vote for exactly `shape.winners` emcees. Tournaments check the battle's format only when a battle is bound (`set_tournament_match`).

## Goals / Non-Goals

**Goals:** change a battle's format in place; never leave judging that breaks the vote-count rule; never break a bracket's format.

**Non-Goals:** keeping judging across a format change; changing the format of a tournament; forcing parts to share their main battle's format (not a rule today).

## Decisions

- **New migration replacing `save_battle`** with two additions: if `p_id` is set and the new type differs from `existing.type`, raise `tournament_battle_type` when `tournament_matches.battle_id = p_id`, and set `judging = '[]'` (alongside the existing promo reset). Alternative: keep judging and let admins fix it — rejected, as it would leave stored judging that `save_battle_judging` would reject, and the judging modal would load invalid data.
- **Reuse `tournament_battle_type`** instead of a new error key; the admin already maps it to "The battle must have the tournament's format."
- **Form**: render `BattleTypeSelect` for both create and update; on update add a description warning that a format change clears the judging. The existing `getChangedFields` path already sends `type` only when it changed.

## Risks / Trade-offs

- [Admin changes format by mistake and loses judging] → the picker description warns about it; the save also needs matching emcee and winner counts, so an accidental change fails before anything is dropped unless the emcees are adjusted too.

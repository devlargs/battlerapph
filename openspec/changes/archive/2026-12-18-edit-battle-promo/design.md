# Design

## Context

`save_battle` (latest in `20261218000400_battle_parts.sql`) already validates promo against winners, and takes `promo` from the merged row, so an update that sends `promo` already works at the database level. What it does not do: clear `battles.judging` (which `save_battle_judging` refuses for promo battles, but which an existing battle may already hold), or keep parts in step with their main battle. The admin form hides the Promo switch on update. `battle_records`, `emcee_stats`, the admin "No winner yet" filter and the site all derive from `promo` and `battle_emcees` at read time, so nothing else is stored that needs recomputing.

## Goals / Non-Goals

**Goals:** promo editable on update; the save leaves no promo battle with winners or judging; a battle group (main + parts) has one promo setting.

**Non-Goals:** keeping judging around while promo is on (it is dropped, not hidden); changing format or event on update.

## Decisions

- **Cascade inside `save_battle`, not the client.** One transaction, and API callers get the same rules. Alternative (client clears judging via `save_battle_judging`) is two writes and the judging RPC refuses promo battles anyway.
- **Clear judging only on the non-promo → promo transition** (`existing.promo = false and is_promo`). Saving an already-promo battle stays a no-op for judging.
- **A part's promo is taken from its main battle** in `save_battle` (overriding whatever was sent), and **a main battle's save updates `promo` on its parts** (clearing their judging when they become promo). Parts never have winners, so only promo and judging move. Alternative (reject mismatches with an error) would force admins to edit each part separately for no benefit.
- **Form:** show the Promo switch on update unless `partOf` is set, with a description noting that winners and judging are cleared. The existing promo watcher already hides and clears winners; `getChangedFields` sends `promo` only when it changed.

## Risks / Trade-offs

- [Judging is lost when promo is switched on by mistake] → the switch's description says so; judging can be re-entered.
- [Existing data with parts whose promo differs from their main] → the migration aligns parts to their main battle's promo once.

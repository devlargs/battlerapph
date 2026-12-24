# Proposal

## Why

A battle saved with the wrong format (for example a three-way battle entered as 1v1 before 1v1v1 existed) cannot be fixed: the update form has no format picker, so the admin gets "The number of emcees does not match the battle type" and has to delete and re-create the battle, losing its verses, judging and links.

## What Changes

- The battle update form shows the Battle Type picker with the battle's current format, so an admin can change it together with the emcees and winners.
- Saving a battle with a new format drops its stored judging, because each judge's vote count depends on the format.
- Changing the format of a battle bound to a tournament match fails with `tournament_battle_type`, since the bracket needs the tournament's format.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the Battle form lets the format be changed on update (replacing "Format SHALL be set only when creating" and the "Format on update" scenario), and a new requirement covers what changing the format does to judging and tournament matches.

## Impact

- `supabase/supabase/migrations`: new migration replacing `save_battle` (judging reset on type change, tournament guard), plus a check in `tools/src/migration-checks/`.
- `apps/admin/src/pages/Battles/components/BattleFormDrawer.tsx`: type picker on update.
- `apps/admin/CHANGELOG.md`, `supabase/CHANGELOG.md`.

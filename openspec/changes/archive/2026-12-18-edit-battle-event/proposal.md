# Proposal

## Why

A battle saved under the wrong event can't be fixed from the admin console: the battle form shows the event picker only when creating. Admins have to delete and recreate the battle, which loses its verses, judging and other links.

## What Changes

- The admin battle form shows the event picker when updating a battle too, prefilled with its current event and still required.
- Saving a changed event moves the battle to the new event. Its date, event page and league follow from the new event.
- The existing part rules still apply. A part can't move away from its main battle's event, and a main battle with parts can't move until its parts are unlinked. Those saves fail with the existing error messages.
- Format stays create-only.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `battle-management`: the Battle form requirement lets admins set the event when updating, not only when creating.

## Impact

- `apps/admin/src/pages/Battles/components/BattleFormDrawer.tsx` (event field shown on update) and its test.
- No migration: `save_battle` already merges `event_id` on update, and the `battle_part_event` / `battle_part_main_moved` checks already guard part links. `handleApiError` already maps both keys.

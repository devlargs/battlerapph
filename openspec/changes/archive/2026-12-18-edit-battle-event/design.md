# Design

## Context

`BattleFormDrawer` renders the format (`type`) and `event` fields inside `drawerType === 'create'`. The update path already diffs values with `getChangedFields` and sends only changed fields through `toBattleInput`, which maps `event` to `eventId`. `save_battle` merges the sent fields over the stored row, so `event_id` already updates when sent. The part triggers already reject the moves that would break a part link: `battle_part_event` for a part and `battle_part_main_moved` for a main battle with parts.

## Goals / Non-Goals

**Goals:** let admins change a battle's event from the update form.

**Non-Goals:** changing format on update (participant counts and winners depend on it), and moving a main battle together with its parts in one save.

## Decisions

- **Show only the event field on update.** Move `EventSelect` out of the create-only block and keep `BattleTypeSelect` inside it. The same required validator applies, so an update can't clear the event.
- **No new database code.** The RPC and triggers already enforce the rules. Errors surface through `handleApiError`, which already has sentences for both part keys.
- **Parts follow the picked event.** `BattlePartFields` already reads the form's event, so its "Part of" choices refresh when the event changes.

## Risks / Trade-offs

- If an admin changes the event while the "Part of" field still points at a battle in the old event, the save fails with `battle_part_event`. The admin then has to clear "Part of" first. This is acceptable because part links are rare (2010–2011 uploads only).

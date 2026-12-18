# Proposal

## Why

Promo can only be set when a battle is created, so a battle saved with the wrong promo setting (for example a Royal Rumble that was really a promo) cannot be fixed from the console. Switching promo changes what the battle counts for, so the dependent data has to follow.

## What Changes

- The battle form shows the Promo switch when updating a battle, not only when creating one.
- Turning promo on for an existing battle clears its winners and its stored judging, so it stops counting toward records and no longer shows judges.
- Turning promo off requires the format's winners again (unless the battle is a part), as for any non-promo battle.
- A main battle's parts follow its promo setting; a part takes its main battle's promo and has no Promo switch of its own.
- Records, win rates and the "No winner yet" list follow on their own because they are derived from the battle's promo flag and winners.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: promo is editable on update, and switching it cascades to winners.
- `battle-judging`: turning a battle promo clears its stored judging.
- `battle-parts`: parts share their main battle's promo setting.

## Impact

- `supabase`: new migration replacing `save_battle` (clear judging when a battle becomes promo, sync promo across a main battle and its parts) with a check in `tools/src/migration-checks/`.
- `apps/admin`: `BattleFormDrawer` shows the Promo switch on update and hides it for parts.
- No web change: the site already reads promo, winners, judging and records per request.

# Proposal

## Why

While "Add multiple" creates battles, each saved battle vanishes from the list at once and the rows below jump up. It is hard to tell which battle was saved, and it looks like it was deleted.

## What Changes

- A saved battle first shows a green "Created" mark in its row, then slides out and fades while the rows below move up into its place.
- The window closes, or lets the superadmin save again, only after the last saved battle has left the list.
- With reduced motion turned on, the row shows "Created" and fades without moving.

Out of scope: removing a battle by hand with its X button, which stays instant.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: new requirement for how a created battle leaves the "Add multiple" list.

## Impact

`AddBattlesModal` and `DraftBattleRow` in `apps/admin`, a new CSS module, their tests and the admin changelog. No schema, API or dependency changes.

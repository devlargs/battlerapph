# Proposal

## Why

Every verse save sets the battle's status to In Progress. Fixing one typo in a Published battle therefore marks its lyrics as an unchecked draft on the website until an admin remembers to publish it again.

## What Changes

- Saving lines of a Published battle keeps it Published.
- Accepting a verse from feedback on a Published battle keeps it Published too.
- Unchanged: a battle that is not Published becomes In Progress when lines are saved, a battle left with no lines becomes Empty, and Unpublish still sets In Progress.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the Publishing requirement says what saving does to the status.

## Impact

- `supabase`: a migration replacing `save_battle_verses` (same signature), with a migration check.
- `apps/admin`: `updateBattleFlags` in `src/api/battles.ts`.
- Battles that earlier edits already moved to In Progress are not restored; nothing records that they were Published.

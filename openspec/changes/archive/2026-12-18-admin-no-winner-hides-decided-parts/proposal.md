# Proposal

## Why

A part (part 2, 3, …) never records winners; its result is the main battle's. The admin "No winner yet" filter only checks the battle's own winners, so every part stays listed even after its main battle's winner is set (Dello vs Batas pt. 2 still shows once pt. 1 has a winner).

## What Changes

- The admin Battles "No winner yet" filter also hides a part whose main battle has a winner recorded.
- A part whose main battle has no winner yet stays listed, as does a battle with no parts.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the "No winner yet" scenario of the Battle list requirement treats a part as decided when its main battle has a winner.

## Impact

- `apps/admin/src/api/battles.ts` (`fetchBattles` query). No migration, no web change.

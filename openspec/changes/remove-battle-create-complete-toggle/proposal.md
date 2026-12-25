# Proposal

## Why

A battle's verses are still being edited after the battle is created, so nobody ever turns Complete on in the Create Battle form. The switch is only noise there.

## What Changes

- The Create Battle form no longer shows the Complete switch; a new battle always starts as not complete.
- The Update Battle form keeps the switch, so a battle can still be marked complete once its verses are done.

Out of scope: the All/Complete/Incomplete filter, and the Complete switch on other forms (emcees, events, leagues, locations, tournaments).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: "Battle form" offers Complete only when updating.

## Impact

- `apps/admin`: the battle form and its tests, the create path of the battle save, `CHANGELOG.md`.
- No migration, dependency or environment variable.

# Proposal

## Why

Battles imported from the old database can be non-promo yet have no winner recorded. The admin encodes results by hand and has no way to list just those battles, so they page through the whole list looking for rows without a green name.

## What Changes

- The admin Battles page gets a "No winner yet" toggle. When on, the list shows only non-promo battles that have no winner recorded.
- The toggle combines with search, the completeness filter and sorting, resets to page 1 when changed, and is cleared by "Clear filters".

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the Battle list requirement gains the "No winner yet" filter.

## Impact

- `apps/admin`: Battles page header, battle list store, `fetchBattles` in `src/api/battles.ts`.
- No migration, no new dependency, no change to the website or mobile app.

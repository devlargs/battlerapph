# Proposal

## Why

The admin Battles page shows no date, so admins cannot tell when a battle happened or list battles in chronological order.

## What Changes

- The admin Battles table gets a Date column: the date of the battle's event (battles have no date of their own; the event date is the source of truth). A battle whose event has no date shows "N/A".
- The Date column is sortable: clicking its header toggles oldest first / newest first. Battles whose event has no date go last in both directions.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: the Battle list requirement shows each battle's date and can sort by it.

## Impact

- `apps/admin/src/api/battles.ts` (select the event date, new `date` sort key), `apps/admin/src/pages/Battles/components/BattlesTable.tsx` (column), `apps/admin/src/pages/Battles/store/useBattle.ts` (sort key). No migration, no web change (the public battles page already shows a date and has a "Most recent" sort).

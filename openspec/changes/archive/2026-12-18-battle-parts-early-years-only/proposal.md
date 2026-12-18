# Proposal

## Why

Split "pt. 1 / pt. 2" uploads only happened in FlipTop's early years (2010–2011), but the admin battle form shows the "Part of" field on every battle. Admins see a field that never applies to most battles, and could link a rematch or a later battle as a part by mistake.

## What Changes

- The admin battle form shows "Part of" (and the part number) only when the battle's event was held in 2010 or 2011, by Philippine date.
- With no event picked, or an event with no date or a date in another year, the field is hidden.
- A battle that is already linked as a part keeps the field visible whatever its event's year, so an admin can still unlink it.
- No database change: the database rules for parts (same event, dated event) stay as they are.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-parts`: the "Admins link parts" requirement now limits the form field to battles whose event was held in 2010–2011.

## Impact

- `apps/admin/src/pages/Battles/components/BattlePartFields.tsx` (hides itself outside 2010–2011)
- `apps/admin/src/api/events.ts` (reads one event's date)
- `apps/admin/src/pages/Battles/components/BattleFormDrawer.test.tsx` (tests)

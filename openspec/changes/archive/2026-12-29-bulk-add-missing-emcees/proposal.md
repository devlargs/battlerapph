# Proposal

## Why

A pasted lineup or playlist from a new league often has several emcees that are
not in the database yet. Each one is added on its own with its "Add Emcee"
button, which is slow when a card has many new names.

## What Changes

- The "Add multiple" battles window gets an "Add N new emcees" button beside
  "Create N battles", shown while at least one name in the list matches no emcee.
- Clicking it asks for confirmation, listing every name to be created.
- Confirming creates each name as an emcee (alias alone, not complete), one by
  one, exactly as the single "Add Emcee" button does, and the list picks them up.
- A name that is refused stays unmatched with its own button; the others are kept.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: "Adding a missing emcee from the lineup" also allows
  adding every unmatched name at once after a confirmation.

## Impact

- `apps/admin/src/pages/Battles/components/AddBattlesModal.tsx` (button, confirm, loop)
- `apps/admin/src/pages/Battles/lib/lineup.ts` (pure helper listing unknown names)
- Tests next to both. No database, web or edge-function change.

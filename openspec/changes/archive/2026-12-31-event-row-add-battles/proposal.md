# Proposal

## Why

Adding an event's lineup means leaving the Events page, opening Battles, clicking "Add multiple" and finding the same event again in the picker. The admin already has the event in front of them on the Events list.

## What Changes

- Each row of the admin Events list gets an **Add battles** action (superadmins only, like "Add multiple" on Battles).
- It opens the existing "Add multiple battles" window, reused as is, with that row's event already picked.
- The list being prepared is the same one the Battles page keeps, so drafts already in it stay and now go to the picked event.

## Capabilities

### New Capabilities

### Modified Capabilities
- `admin-content-lists`: adds a requirement for opening "Add multiple battles" from an event row.

## Impact

- `apps/admin/src/pages/Battles/components/AddBattlesModal.tsx` (optional starting event)
- `apps/admin/src/pages/Events/components/EventsTable.tsx` (row action, mounts the window)
- Tests for both. No database, web or dependency changes.

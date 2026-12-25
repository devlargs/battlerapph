# Proposal

## Why

The Verses page can only be narrowed by All / Complete / Incomplete. Admins cannot list the battles that still have no lines, are being worked on, or are already published, although each row shows that status.

## What Changes

- The Verses page gets the shared "Advanced filters" button with three switches: Empty, In Progress and Published.
- Switches combine: with several on, battles with any of those statuses are listed. With none on, every status is listed.
- "Clear Filters" also turns these switches off.
- All / Complete / Incomplete stays where it is and applies together with the status switches.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: new requirement for filtering the Verses list by status.

## Impact

- `apps/admin/src/pages/Verses` (store, page, table) and `apps/admin/src/api/battles.ts` (the unused single `status` list param becomes `statuses`).
- No database change, no new dependency.

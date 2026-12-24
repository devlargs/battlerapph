# Proposal

## Why

162 of the 181 emcees with a picture show an empty Image cell on the admin Emcees page. Their record holds only the picture's source link (a `fliptop.com.ph` address); the stored copy, `image`, is empty. The edit form previews the source link and the website shows it, so the picture looks saved everywhere except the table, which reads `image` alone. All 162 links still return a picture.

## What Changes

- The Emcees table shows the stored picture, and falls back to the source link when there is no stored copy. The Reppin table already does this.
- An emcee with neither keeps an empty cell.
- Out of scope: copying the 162 pictures into our own storage, and the order of the Image column sort, which still follows the stored copy only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-management`: says which picture the Emcees list shows.

## Impact

- `apps/admin/src/pages/Emcees/components/EmceesTable.tsx` and a new test beside it
- `apps/admin/CHANGELOG.md`
- No database, edge function or dependency change

# Proposal

## Why

The admin list pages each show their extra filter in a different control: the Emcees page uses a chip for "Most battles", the Battles page uses a switch for "No winner yet". Every new toggle makes the header row longer and less consistent. Admins also have no way to list the emcees that still need a picture.

## What Changes

- Add one shared "Advanced filters" button to the list page header. It opens a panel that holds the page's extra toggles, all drawn as the same switch with a label and a one-line description. The button shows how many toggles are on.
- Move "Most battles" (Emcees) and "No winner yet" (Battles) into that panel. Their behaviour does not change.
- Add a "No picture" toggle to the Emcees page: only emcees with neither a stored picture nor a picture source link (an empty Image cell).
- The All / Complete / Incomplete control stays where it is on every page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: new requirement for the shared Advanced filters panel.
- `emcee-management`: new "No picture" filter requirement.

## Impact

- `apps/admin/src/components/PageHeader` (new `advancedFilters` prop and panel component).
- `apps/admin/src/pages/Emcees` (store, page, table) and `apps/admin/src/api/emcees.ts` (`noPicture` list param).
- `apps/admin/src/pages/Battles/index.tsx`.
- No database change, no new dependency.

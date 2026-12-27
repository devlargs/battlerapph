# Simple emcee record in the admin

## Why

The Record column on the admin Emcees page shows "1W / 0L" in green and red. The colours and letters add noise to a value that reads fine as "1-0".

## What Changes

- The Record column shows wins, a hyphen and losses in the normal text colour, for example "31-9".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-management`: the emcee list's record is shown as plain "wins-losses".

## Impact

- `apps/admin/src/pages/Emcees/components/EmceesTable.tsx` and its test. No data, API or dependency changes. The public site is unchanged.

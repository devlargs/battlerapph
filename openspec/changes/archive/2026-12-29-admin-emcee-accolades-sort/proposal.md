# Proposal

## Why

The Emcees page shows accolades but cannot order by them, so an admin has to page through the whole list to find the most decorated emcees.

## What Changes

- The Accolades column header sorts the list by how many accolades each emcee has.
- Advanced filters gets a "Most accolades" toggle, highest first, next to "Most battles" and "Most viewed".

Every accolade counts as one: a championship weighs the same as a semi-final. Out of scope: showing the number in the column, and any change to the public website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `emcee-management`: the emcee list can be ordered by number of accolades

## Impact

- `supabase`: one migration (computed column `emcee_accolade_count`, following `emcee_battle_count`) and a check
- `apps/admin`: emcee list API, table header and Advanced filters
- No dependency or environment variable

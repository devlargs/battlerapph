# Proposal

## Why

The Emcees page in the admin shows how many battles an emcee has but not how much they are watched, so admins can't tell which popular emcees to complete first.

## What Changes

- Add a sortable "Views" column to the Emcees table, after "Battles": the total YouTube views of the emcee's battles, short ("4.3m") with the exact count on hover, like the Battles and Verses tables.
- Add a "Most viewed" toggle to the page's Advanced filters panel, next to "Most battles". It orders the list by total views, highest first. The two toggles set the order, so turning one on turns the other off.
- The total is the same one the website shows for the emcee.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-management`: "Emcee list" gains the views column and sort; new requirements cover the total and "Most viewed".

## Impact

- `supabase/supabase/migrations`: a new forward-only migration, with a check in `tools/src/migration-checks`.
- `apps/admin`: `src/api/emcees.ts` and `src/pages/Emcees`.
- No new dependencies or environment variables. Web and mobile are untouched.

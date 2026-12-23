# Proposal

## Why

Admins can't see which emcees have battled the most. The Emcees page only sorts by name or picture, so there is no way to bring the most active emcees to the top.

## What Changes

- Add a "Battles" column to the admin Emcees table showing each emcee's number of battles (a battle uploaded in parts counts once, promo battles count), the same number the public profile shows.
- Add a "Most battles" toggle next to the All/Complete/Incomplete filter. It orders the list by number of battles, highest first, with ties ordered by alias A → Z. The Battles column header can also be clicked to sort either way.
- It works with the search box and the Complete filter. Clear filters turns it off.
- A new forward-only migration adds `public.emcee_battle_count(public.emcees)`, a computed column PostgREST can select and order by, so paging stays in the database.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-management`: the "Emcee list" requirement gains the Battles column and the "Most battles" sort.

## Impact

- `supabase/supabase/migrations`: new migration; check in `tools/src/migration-checks`.
- `apps/admin`: `src/api/emcees.ts` (sort key, select), `pages/Emcees` (toggle, column, store).
- No new dependencies or environment variables. Web and mobile untouched.

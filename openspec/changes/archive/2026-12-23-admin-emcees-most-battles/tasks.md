# Tasks

## 1. Database

- [x] 1.1 Add a migration creating `public.emcee_battle_count(public.emcees)` (parts counted once, promos counted)
- [x] 1.2 Add a migration check covering the count and ordering by it
- [x] 1.3 Apply the migration to the remote Supabase project

## 2. Admin

- [x] 2.1 Add the `battleCount` sort key and `battleCount` to `src/api/emcees.ts`, selecting and ordering by the computed column
- [x] 2.2 Add the Battles column (sortable) to `EmceesTable`
- [x] 2.3 Add the "Most battles" toggle to the Emcees page header and reset it in Clear filters
- [x] 2.4 Add a CHANGELOG line for admin and supabase

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck`

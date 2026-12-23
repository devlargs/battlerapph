# Tasks

## 1. Database

- [x] 1.1 Add a migration replacing `public.web_search_emcees` so every hit carries `totalViews`
- [x] 1.2 Extend the migration checks to cover `totalViews` (parts counted once, 0 without battles, present under every sort)
- [x] 1.3 Apply the migration to the remote Supabase project

## 2. Data package and web

- [x] 2.1 Add `totalViews` to `EmceeHit` in `packages/data`
- [x] 2.2 Show the views line on each card in `Emcees.tsx` and loosen the grid spacing and card padding
- [x] 2.3 Add a web changelog entry and a supabase changelog entry

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck`

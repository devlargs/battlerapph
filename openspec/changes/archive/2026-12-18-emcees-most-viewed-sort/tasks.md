## 1. Database

- [x] 1.1 Add migration replacing `public.web_search_emcees` with a `views_desc` ordering by total battle views
- [x] 1.2 Add a migration check covering `views_desc` ordering (parts summed, no-battle emcees last by alias, relevance first with a query)
- [x] 1.3 Apply the migration to the remote Supabase project

## 2. Data package and web

- [x] 2.1 Add `views_desc` to `EmceesSortOption` in `packages/data`
- [x] 2.2 Accept `views_desc` in `validateEmceesSearch` and cover it in `list-search-params.test.ts`
- [x] 2.3 Add the "Most viewed" option to the sort select in `Emcees.tsx`

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck`

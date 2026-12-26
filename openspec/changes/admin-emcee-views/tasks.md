# Tasks

## 1. Database

- [ ] 1.1 Add a migration creating `public.emcee_total_views(public.emcees)`; verify with a migration check covering split uploads, promos, emcees without battles and ordering
- [ ] 1.2 Apply it to the remote Supabase project; verify the top totals through the REST API match the website's

## 2. Admin

- [ ] 2.1 Select and order by the total in `src/api/emcees.ts`; verify with an API test
- [ ] 2.2 Add the sortable "Views" column; verify with a table test
- [ ] 2.3 Add the "Most viewed" toggle; verify with tests for turning it on, switching with "Most battles" and Clear filters

## 3. Finish

- [ ] 3.1 Add the admin and supabase changelog lines; verify `npm run test`, `npm run typecheck` and the admin lint pass

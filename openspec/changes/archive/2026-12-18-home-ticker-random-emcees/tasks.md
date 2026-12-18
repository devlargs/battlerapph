# Tasks

## 1. Database

- [x] 1.1 Add migration creating `public.web_random_emcees(p_limit)` (aliases, random order, clamped limit, granted to anon/authenticated/service_role); verify with `npm run test` (migration replay)
- [x] 1.2 Add a check in `tools/src/migration-checks/web.mjs` that it returns the requested number of distinct aliases, clamps the limit, and works for anon; verify with `npm run test`
- [x] 1.3 Apply the migration to the remote Supabase project; verify with `supabase migration list`

## 2. Data layer

- [x] 2.1 Add `queryRandomEmceeNames` and `randomEmceeNamesQueryOptions` to `@battlerapph/data` with a test using a fake client; verify with `npm run test`

## 3. Website

- [x] 3.1 Switch the ticker in `apps/web/src/components/Home.tsx` to the new query and remove the random-page logic; add a line to `apps/web/CHANGELOG.md` and `supabase/CHANGELOG.md`; verify with `npm run typecheck`

## Workflow follow-up

- Archive the change and commit to `staging`.

# Tasks

## 1. Database

- [x] 1.1 Add a migration that recreates `web_featured_battle` with the default month `to_char(now() at time zone 'Asia/Manila', 'YYYY-MM')`, keeping its signature and grants; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Add a check in `tools/src/migration-checks/web.mjs` that the function body uses `Asia/Manila` and still returns NULL for a month with no feature; verify with `npm run test`
- [x] 1.3 Add a `fix:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Admin console

- [x] 2.1 Change `currentMonthYear` in `apps/admin/src/api/featuredBattles.ts` to compute the month in `Asia/Manila` (for example with `Intl.DateTimeFormat` and `timeZone: 'Asia/Manila'`), with a unit test that fixes the clock at 2026-02-28T19:00:00Z and expects `2026-03`; verify with `npm run vitest -w battlerapph-admin`
- [x] 2.2 Add a `fix:` line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 3. Website

- [x] 3.1 Add a `fix:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md` saying the featured battle now changes at midnight Philippine time

## 4. Verify

- [x] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass

## Workflow follow-up

- Push the migration with `npx supabase db push` from `supabase/` before or with the admin deploy.

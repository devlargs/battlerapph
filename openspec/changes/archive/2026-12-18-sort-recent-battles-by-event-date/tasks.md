# Tasks

## 1. Database

- [x] 1.1 Add a migration that replaces `public.web_search_battles`, ordering `recent` by the event date (newest first, undated last) instead of `updated_at`; verify with `npm run test`
- [x] 1.2 Extend `tools/src/migration-checks/web.mjs` with a check that an edited battle from an older event sorts after a battle from a newer event under `recent`; verify it passes in `npm run test`
- [x] 1.3 Apply the migration to the remote Supabase project; verify the function definition there orders by event date

## 2. Release notes

- [x] 2.1 Add a user-facing line under `## [Unreleased]` in `supabase/CHANGELOG.md` and `apps/web/CHANGELOG.md`; verify with `npm run typecheck` and `npm run test` passing

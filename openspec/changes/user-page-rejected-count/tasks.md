# Tasks

## 1. Database

- [ ] 1.1 Migration: `web_user_feedback` returns `rejectedCount`; cover it in `tools/src/migration-checks/user-pages.mjs`; add a line to `supabase/CHANGELOG.md`.
- [ ] 1.2 Apply it to the remote project and confirm the function returns the count.

## 2. Website

- [ ] 2.1 `rejectedCount` in `packages/data`, "Rejected" on the user page, tests, and a line in `apps/web/CHANGELOG.md`.

## 3. Checks

- [ ] 3.1 `npm run test` and `npm run typecheck` pass.

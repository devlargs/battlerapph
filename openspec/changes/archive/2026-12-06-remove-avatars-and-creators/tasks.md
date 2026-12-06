# Tasks

## 1. Database

- [x] 1.1 Add a migration that drops the `avatars: owner insert/update/delete` policies, deletes the `avatars` bucket when it has no objects, and drops `public.creators`; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 In `tools/src/verify-migrations.mjs`, replace the two avatar upload checks with checks that the `avatars` bucket and the `creators` table no longer exist; verify with `npm run test`
- [x] 1.3 Add a `misc:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Tools and docs

- [x] 2.1 Remove the creators step (and its log line) from `tools/src/import-from-mongo.mjs`; verify with `node --check tools/src/import-from-mongo.mjs`
- [x] 2.2 Remove `'creator'` from the image folder type in `apps/admin/src/lib/images.ts` and add a `misc:` line to `apps/admin/CHANGELOG.md`; verify with `npm run typecheck -w battlerapph-admin`
- [x] 2.3 Remove `cre_`, `creator/` and the avatars bucket from `supabase/CLAUDE.md`; verify with a search for `avatars` and `creators` returning no live references outside old migrations

## 3. Verify

- [x] 3.1 Run `npm run typecheck` and `npm run test` from the root; both pass

## Workflow follow-up

- Before `npx supabase db push`: export `creators` and empty the `avatars` bucket on the hosted project.

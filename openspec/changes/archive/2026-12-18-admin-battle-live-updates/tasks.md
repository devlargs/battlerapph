# Tasks

## 1. Database

- [x] 1.1 Add Realtime stubs (`realtime` schema, `messages` with RLS, `topic()`, `send()`) to `tools/src/verify-migrations.mjs`; verify `npm run test -w battlerapph-tools` still replays every migration
- [x] 1.2 Add a migration with the `battles` broadcast trigger (skip without `auth.uid()`, never fail the write) and the admin-only `realtime.messages` policies for `admin:battles`
- [x] 1.3 Add `tools/src/migration-checks/battle-live-updates.mjs`: an admin save sends one message with id, op, versesChanged, byId and byName and no lyrics; a service-role update (the stats refresh) sends none; admins can read and insert on the topic, a non-admin and anon cannot; verify `npm run test`
- [x] 1.4 Add a line under `## [Unreleased]` in `supabase/CHANGELOG.md`; apply the migration to the hosted project and check the trigger and policies exist

## 2. Admin console

- [x] 2.1 Add `src/api/battleLive.ts`: the channel hook, change handling through the list cache, the change and presence store, and a presence tracker; unit-test the change handling and the presence selector; verify `npm run vitest -w battlerapph-admin`
- [x] 2.2 Mount the hook on the Battles and Verses pages; show other admins' usernames on battle rows in both lists; verify typecheck
- [x] 2.3 Track presence and show "also editing" and "updated by" notices in the battle drawer and the verse editor (with Reload when verses changed); verify with a component test for the editor notice
- [x] 2.4 Add a line under `## [Unreleased]` in `apps/admin/CHANGELOG.md` and a Realtime note in `apps/admin/CLAUDE.md`

## 3. Verify

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; every package passes except `@battlerapph/data`, which already failed on staging before this change (`line-progress.test.ts` imports a missing `getLineProgress`)
- [x] 3.2 Against the hosted project, subscribe as an admin and as anon to `admin:battles`, make an admin battle update and confirm only the admin receives it (done with a temporary admin, emcees and battle, all deleted afterwards; anon was refused with Unauthorized; presence sending is covered by the PGlite policy check only)

## Workflow follow-up

- Archive the change once implemented and verified, then commit to `staging`.

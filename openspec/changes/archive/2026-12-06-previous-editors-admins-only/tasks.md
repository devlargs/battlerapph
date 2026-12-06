# Tasks

## 1. Database

- [x] 1.1 Add a migration that recreates `web_previous_editors` joining `profiles` with `role in ('admin', 'superadmin')`, keeping its signature, `security definer` and grants; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Extend the previous-editors check in `tools/src/migration-checks/web.mjs`: an approval by a user with role `user` is left out, and one by an admin is still returned; verify with `npm run test`
- [x] 1.3 Add a `misc:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Verify

- [x] 2.1 Run `npm run typecheck` and `npm run test` from the root; both pass

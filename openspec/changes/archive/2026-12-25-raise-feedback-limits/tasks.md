# Tasks

## 1. Database

- [x] 1.1 Add a migration with the new limits and the picture limit
- [x] 1.2 Update `tools/src/migration-checks/submission-limits.mjs`; verify `npm run test`

## 2. Submit function

- [x] 2.1 Pass `p_picture` from `submit`

## 3. Ship

- [x] 3.1 Update `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`
- [x] 3.2 Run `npm run test` and `npm run typecheck`
- [x] 3.3 Push the migration, deploy `submit`, and check the limits on the hosted project

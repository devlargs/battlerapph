# Tasks

## 1. Database

- [ ] 1.1 Migration: private `youtube_refresh_attempts` table and service-role-only `claim_youtube_refresh`; check access, each answer, the hourly, /64, shared and daily limits, and the secret-key exemption in `tools/src/migration-checks/youtube-refresh.mjs`
- [ ] 1.2 Trigger that keeps `updated_at` on count-only writes; check that a recount keeps it and any other edit changes it

## 2. YouTube function

- [ ] 2.1 Open `refresh` to visitors through the claim, return the counts, set the counted date only on success; test the pure helpers in `tools/src/function-checks/youtube.test.mjs`
- [ ] 2.2 Apply the migration and deploy the function; verify against the hosted project

## 3. Website

- [ ] 3.1 Refresh call, staleness rule and query options in `packages/data`, with tests
- [ ] 3.2 Battle page merges the recounted numbers; verify in the running site

## 4. Finish

- [ ] 4.1 `supabase/CLAUDE.md`, `apps/web/CLAUDE.md` and `packages/data/CLAUDE.md`, and both changelogs
- [ ] 4.2 Root `npm run test` and `npm run typecheck` pass

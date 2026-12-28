# Tasks

## 1. Database

- [x] 1.1 Add migration `supabase/supabase/migrations/<timestamp>_youtube_uploads.sql`: the `youtube_uploads` table, RLS (admin select, admin update of `dismissed_at`/`dismissed_by` only, no client insert or delete), a `dismissed_by` stamp trigger, and the `youtube_uploads_pending` security-invoker view that excludes uploads used by any battle's `youtube_id` or `youtube_video_urls`
- [x] 1.2 Add `tools/src/migration-checks/youtube-uploads.mjs` covering: a user reads nothing, an admin reads, an admin insert is refused, dismiss/restore works and stamps `dismissed_by`, a battle with the video as `youtube_id` hides the upload, a battle with it only in a later `youtube_video_urls` entry (`youtu.be` form) hides it too, and service-role re-insert with `on conflict do nothing` keeps `first_seen_at` and `dismissed_at`. Verify with `npm run test -w battlerapph-tools`
- [x] 1.3 Add the Unreleased line to `supabase/CHANGELOG.md`, add the table to the schema notes in `supabase/CLAUDE.md`, and regenerate or extend `apps/admin/src/types/database.ts` with `youtube_uploads` / `youtube_uploads_pending`

## 2. Upload watcher

- [x] 2.1 Add `supabase/supabase/functions/youtube/uploads.ts` (`WATCHED_CHANNELS` with FlipTop `UCBdHwFIE4AJWSa3Wxdu7bAQ` and Motus Battle `UCe-t5kODRLIFwgU9mmor-LQ`, `isBattleTitle`, `battleUploads`) and `tools/src/function-checks/youtube-uploads.test.mjs`. Cover the spec scenarios (both channels' battles kept, sound check ignored, "Canvas" ignored, `vs.` and `VS` kept, errors throw). Add it to the tools `test` script and verify it passes
- [x] 2.2 Add the `uploads` action to the `youtube` function (secret key only, upsert with `ignoreDuplicates`, 502 naming a channel that failed), document it in `supabase/CLAUDE.md` and deploy it. Verify a call without the key is refused, a call with it stores uploads from both channels, and a second call reports nothing new
- [x] 2.3 Add `.github/workflows/watch-youtube-uploads.yml` (hourly cron `17 * * * *`, `workflow_dispatch`, secret `SUPABASE_SECRET_KEY`, 5 min timeout). Add "Watch YouTube uploads" to `report-workflow-failures.yml`, and document the workflow and the secret in the root `CLAUDE.md` next to `keep-supabase-awake.yml`

## 3. Admin: New Uploads page

- [x] 3.1 Add `battleNameFromTitle` to `packages/utils` with tests ("FlipTop - Shehyee vs Keelan @ Isabuhay 2026 Semifinals" → "Shehyee vs Keelan", "FlipTop - Poison13 vs Keelan | Isabuhay 2026 Finals" → "Poison13 vs Keelan", a title without a prefix unchanged). Verify with `npx turbo run test --filter=@battlerapph/utils`
- [x] 3.2 Add `apps/admin/src/api/youtubeUploads.ts` (list by dismissed state, pending count, set dismissed) and invalidate the upload queries from the battle save's `invalidateBattles`
- [x] 3.3 Add `createDefaults` and `openCreate(defaults)` to the battle store, use them in `BattleFormDrawer` create initial values and clear them on close. Extend `BattleFormDrawer.test.tsx` so a prefilled create shows the name and URL, and a plain create stays empty
- [x] 3.4 Add `apps/admin/src/pages/YoutubeUploads/` (table, empty state, "Show dismissed" switch, Add battle / Dismiss / Restore, the battle drawer mounted on the page), the `/admin/new-uploads` route, and the "New Uploads" nav item with a pending-count badge
- [x] 3.5 Add page tests: rows render newest first, Dismiss removes a row, the switch shows dismissed rows with Restore, Add battle opens the prefilled drawer, and an empty state appears with no rows. Verify they pass with `npx turbo run test --filter=battlerapph-admin`
- [x] 3.6 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 4. Integration check

- [x] 4.1 Run `npm run test` and `npm run typecheck` from the root, and both pass
- [x] 4.2 With the migration and function deployed, verify against the project that the pending list holds the recent FlipTop and Motus Battle uploads not on the site and leaves out those that are

## Workflow follow-up

- GitHub runs a schedule (and the "Run workflow" button) only from the default branch, so the hourly check starts once the workflow file is on `main`.

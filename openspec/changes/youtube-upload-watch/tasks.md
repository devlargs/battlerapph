# Tasks

## 1. Database

- [ ] 1.1 Add migration `supabase/supabase/migrations/<timestamp>_youtube_uploads.sql`: the `youtube_uploads` table, RLS (admin select, admin update of `dismissed_at`/`dismissed_by` only, no client insert or delete), a `dismissed_by` stamp trigger, and the `youtube_uploads_pending` security-invoker view that excludes uploads used by any battle's `youtube_id` or `youtube_video_urls`
- [ ] 1.2 Add `tools/src/migration-checks/youtube-uploads.mjs` covering: a user reads nothing, an admin reads, an admin insert is refused, dismiss/restore works and stamps `dismissed_by`, a battle with the video as `youtube_id` hides the upload, a battle with it only in a later `youtube_video_urls` entry (`youtu.be` form) hides it too, and service-role re-insert with `on conflict do nothing` keeps `first_seen_at` and `dismissed_at`. Verify with `npm run test -w battlerapph-tools`
- [ ] 1.3 Add the Unreleased line to `supabase/CHANGELOG.md`, add the table to the schema notes in `supabase/CLAUDE.md`, and regenerate or extend `apps/admin/src/types/database.ts` with `youtube_uploads` / `youtube_uploads_pending`

## 2. Upload watcher

- [ ] 2.1 Add `tools/src/youtube-feed.mjs` (`parseFeed`, `isBattleTitle`, entity decoding, throwing on a non-feed) and `tools/src/youtube-feed.test.mjs` with a saved FlipTop sample feed. Cover the spec scenarios (battle kept, sound check ignored, "Canvas" ignored, `vs.` and `VS` kept, `&amp;` decoded). Add it to the tools `test` script and verify `npm run test -w battlerapph-tools` passes
- [ ] 2.2 Add `tools/src/watch-youtube-uploads.mjs`: a `CHANNELS` list (FlipTop `UCBdHwFIE4AJWSa3Wxdu7bAQ`), fetch with a timeout, parse, filter, upsert with `ignoreDuplicates`, log what was new, and exit non-zero on any error. Add the `watch:uploads` npm script. Verify locally with `npm run watch:uploads -w battlerapph-tools` against the project, and that a second run reports nothing new
- [ ] 2.3 Add `.github/workflows/watch-youtube-uploads.yml` (hourly cron `17 * * * *`, `workflow_dispatch`, Node 24, `npm ci`, secrets `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, 5 min timeout). Add "Watch YouTube uploads" to `report-workflow-failures.yml`, and document the workflow and the new secret in the root `CLAUDE.md` next to `keep-supabase-awake.yml`

## 3. Admin: New Uploads page

- [ ] 3.1 Add `battleNameFromTitle` to `packages/utils` with tests ("FlipTop - Shehyee vs Keelan @ Isabuhay 2026 Semifinals" → "Shehyee vs Keelan", "FlipTop - Poison13 vs Keelan | Isabuhay 2026 Finals" → "Poison13 vs Keelan", a title without a prefix unchanged). Verify with `npx turbo run test --filter=@battlerapph/utils`
- [ ] 3.2 Add `apps/admin/src/api/youtubeUploads.ts` (list by dismissed state, pending count, set dismissed) and invalidate the upload queries from the battle save's `invalidateBattles`
- [ ] 3.3 Add `createDefaults` and `openCreate(defaults)` to the battle store, use them in `BattleFormDrawer` create initial values and clear them on close. Extend `BattleFormDrawer.test.tsx` so a prefilled create shows the name and URL, and a plain create stays empty
- [ ] 3.4 Add `apps/admin/src/pages/YoutubeUploads/` (table, empty state, "Show dismissed" switch, Add battle / Dismiss / Restore, the battle drawer mounted on the page), the `/admin/new-uploads` route, and the "New Uploads" nav item with a pending-count badge
- [ ] 3.5 Add page tests: rows render newest first, Dismiss removes a row, the switch shows dismissed rows with Restore, Add battle opens the prefilled drawer, and an empty state appears with no rows. Verify they pass with `npx turbo run test --filter=battlerapph-admin`
- [ ] 3.6 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 4. Integration check

- [ ] 4.1 Run `npm run test` and `npm run typecheck` from the root, and both pass
- [ ] 4.2 After the migration is pushed and the secret is added, run the workflow by hand. Verify New Uploads lists the recent FlipTop battles not on the site, adding one through Add battle removes it from the list, and the nav count matches

## Workflow follow-up

- The owner adds the `SUPABASE_SECRET_KEY` repo secret and pushes the migration with the Supabase CLI before the first scheduled run.

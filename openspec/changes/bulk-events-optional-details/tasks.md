# Tasks

## 1. Migration

- [ ] 1.1 Add a migration: `events.youtube_playlist_url` with its check, and the `web_*` functions listed in design.md recreated from their latest definitions with incomplete events hidden
- [ ] 1.2 Add `tools/src/migration-checks/hide-incomplete-events.mjs` (and register it) asserting, with one complete and one incomplete event each holding a battle: detail null, hit null, search/filter/years/neighbours/sitemap/stats/league/venue/emcee lists leave out the incomplete one, battle card/hit/detail of its battle show no event but keep the league, and the playlist check accepts a playlist link and refuses a video link (verify: `npm run test -w battlerapph-tools`)

## 2. Admin

- [ ] 2.1 `src/types/database.ts` and `src/api/events.ts`: `youtubePlaylistUrl` on events, plus `useEventPlaylistQuery`
- [ ] 2.2 Event form: optional "Video playlist" field validated as a playlist link; location and date required only when Complete is on
- [ ] 2.3 "Add multiple" events: location, date and picture optional; per-event "Video playlist" field; drafts and validation updated
- [ ] 2.4 "Add multiple" battles: prefill the playlist field from the picked event's playlist
- [ ] 2.5 Update the admin tests for the changed rules (verify: `npm run vitest -w battlerapph-admin`)

## 3. Web

- [ ] 3.1 Guard the emcee page battle list and the home featured battle against a battle without an event

## 4. Release

- [ ] 4.1 `## [Unreleased]` lines in `supabase/CHANGELOG.md`, `apps/admin/CHANGELOG.md`, `apps/web/CHANGELOG.md`
- [ ] 4.2 `npm run test` and `npm run typecheck` pass at the root; apply the migration to the remote project

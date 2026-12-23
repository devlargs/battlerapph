# Tasks

## 1. Database

- [x] 1.1 Add migration `20261218000200_battle_page_details.sql` replacing `web_battle_detail` with `youtubeLikes`, `youtubeStatsUpdatedAt` and `venue` (address, province, region); add `tools/src/migration-checks/battle-page-details.mjs` asserting the new fields and a null venue for an event without one; add a `supabase/CHANGELOG.md` line; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Push the migration to the remote project and verify with a `web_battle_detail` call that a live battle returns the venue and likes

## 2. Shared packages

- [x] 2.1 Add `youtubeLikes`, `youtubeStatsUpdatedAt` and `venue` to the `BattleDetail` type in `@battlerapph/data`; verify with typecheck
- [x] 2.2 Add `formatDuration` and `formatCount` to `@battlerapph/utils` with tests; verify with the utils tests

## 3. Battle page

- [x] 3.1 Add `apps/web/src/lib/battle-facts.ts` building the match, result, video and transcript sections, with tests for a team battle, a missing region, an uncounted video, no video and no transcript; verify with the web tests
- [x] 3.2 Render the "Battle facts" panel in `BattleDetail.tsx` after the video, masking winners while results are hidden; verify typecheck and that a production build serves the venue link in the page HTML
- [x] 3.3 Add a `feat:` line to `apps/web/CHANGELOG.md`; run `npm run test` and `npm run typecheck` from the root

## Workflow follow-up

- Archive the change once verified.

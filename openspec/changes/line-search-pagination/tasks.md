# Tasks

## 1. Database

- [x] 1.1 Migration: `lyric_words.line_count` backfill, statement-level count triggers on `battle_lines`, `web_search_verse_lines` (security definer, anon/authenticated execute) (verify: applied to the remote project; `tangina` first page under 1 s)
- [x] 1.2 Migration check in `tools/src/migration-checks/` covering paging without repeats, cursor end, 2-character minimum, speaker not matched, totals kept by insert/update/delete (verify: `npm run test -w battlerapph-tools`)

## 2. Shared data

- [x] 2.1 `packages/data`: `VerseLinesPage` type, `queryVerseLines`, `verseLinesInfiniteQueryOptions` exported (verify: `npx turbo run typecheck --filter=@battlerapph/data`)

## 3. Website

- [x] 3.1 Search dialog Lines group: paged lines with "Show more lines", totals in the header, battle name instead of speaker label (verify: `npx turbo run typecheck --filter=webapp`)
- [x] 3.2 CHANGELOG line under `## [Unreleased]` in `apps/web/CHANGELOG.md` and `supabase/CHANGELOG.md`

## 4. Verification

- [x] 4.1 `npm run typecheck` and `npm run test` pass at the root

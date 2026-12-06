# Tasks

## 1. Reproduce

- [x] 1.1 Add `tools/src/migration-checks/site-search.mjs` with checks that
  fail on the current schema: the word index exists and holds the seeded
  battle's words; `web_search_battles('ulan payong')` matches across lines;
  `web_search_battles('en')` does not match on lyrics;
  `web_quick_search_lines` returns line hits; omnisearch verses for `ul`
  include only word-prefix matches and are empty for `u`; `anon` cannot run
  `web_search_lines`. Verify that `npm run test -w battlerapph-tools` fails.

## 2. Migration

- [x] 2.1 Create `supabase/supabase/migrations/<ts>_faster_site_search.sql`:
  `lyric_words`, `battle_lyric_words`, RLS and revokes, backfill, `analyze`,
  updated `battles_sync_lines`, `web_word_tsquery`, `web_quick_search_lines`,
  new `web_search_battles` and `web_omnisearch`, `web_search_lines` offset cap
  and revoke. Move existing checks that call `web_search_lines` as `anon` to
  the owner role. Verify with `npm run test`.
- [x] 2.2 Check that the word index follows verse edits (new verses replace
  the words, clearing verses and deleting the battle remove them) and that
  `anon` cannot read either table. Verify with `npm run test`.
- [x] 2.3 Document the tables in `supabase/CLAUDE.md`, the search notes in
  `apps/web/CLAUDE.md`, and add an `[Unreleased]` line to
  `supabase/CHANGELOG.md`.

## 3. Apply and verify on the hosted project

- [x] 3.1 Apply with `npx supabase db push --db-url …` from `supabase/`.
  Verify the migration is listed as applied and the database size.
- [x] 3.2 Time `web_omnisearch` over HTTPS with the anon key for `a`, `lo`,
  `sak`, `ang`, `tugma`, `loonie` and unseen queries; all 200 and well under
  1 s. Check `web_search_battles` for `lo` and `sak` with `explain analyze`.
  Confirm `web_search_lines` over HTTPS as anon is refused.
- [x] 3.3 Run the web app locally against Supabase, open the search box, type
  `lo` and `tugma`, and verify grouped results appear.
- [x] 3.4 Run `npm run typecheck`, `npm run lint` and `npm run build`.

## Workflow follow-up

- Archive the change once verified; commit to `staging` locally with a
  single-line `perf:` title ending in `fixes #14`; the user pushes.

## Notes from applying

- The first push used `lw.word like qw.word || '%'`; with a computed pattern
  the planner could not use the btree, so 3+ character battle searches still
  timed out on live. `20261206001200_battle_search_word_ranges.sql` switches
  to an explicit range plus one GIN lookup per query word, and
  `site-search.mjs` pins that.
- Live after both migrations (anon over HTTPS, pg_stat_statements after a
  reset, 18 omnisearch calls): mean 191 ms, max 511 ms (a cold first call);
  20 parallel short queries all returned 200 in 2.6 s wall. Before: `a`,
  `lo`, `sak`, `ang` returned 500 (statement timeout). Database 297 MB.

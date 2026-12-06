# Design

## Context

Measured on the hosted project (Postgres 17, `ap-southeast-2`, Nano) on
2026-12-06, after the slim-battle-lines change (issue #13):

- The database is 257 MB of the 500 MB cap. `battle_lines` is 192 MB with
  indexes: the primary key, a GIN index on
  `to_tsvector('simple', speaker || ' ' || text)` and a trigram index on
  `text`. `shared_buffers` is 224 MB.
- `anon` has `statement_timeout = 3s`, `authenticated` 8 s. PostgREST calls of
  the search functions peaked at 2.0 s. The 7.9 s maximum in the issue comes
  from `select public.web_omnisearch($1)` run outside PostgREST (a session
  that ran `set role anon`, which does not apply the role's settings).
- The verse-line search filters with `tsv @@ prefix OR text ILIKE '%q%'`. For
  short queries this turns into a scan of most of the table. It then scores
  and counts every match.
- The battle search builds its verse tier by reading every lyric line whose
  words start with the query, to get `battle_id`. For `lo` that is thousands
  of lines on thousands of pages.
- Lyric words: 1.53M distinct `(battle, word)` pairs, 202k distinct words,
  1,377 battles.

## Goals / Non-Goals

**Goals:**
- `web_omnisearch` stays well under 1 s server-side for any query, cold pages
  included, and does a bounded amount of work per call.
- The `/battles` search with a query stops reading `battle_lines`.
- Under 50 MB of new storage.
- The JSON shapes stay the same, so web code does not change.

**Non-Goals:**
- Larger compute, Meilisearch, or any other new service.
- Rate limiting per client (needs an edge or proxy layer).
- Accent-insensitive or stemmed matching.

## Decisions

1. **New `web_quick_search_lines(p_query, p_limit)` for the box.** It needs
   neither totals nor offsets. Candidates are a `UNION` of three subqueries,
   each with its own `LIMIT`, so each bitmap heap scan stops after N rows:
   - exact words (`web_word_tsquery`: `w1 & w2`), limit 150
   - word prefixes (`web_prefix_tsquery`), limit 150
   - `text ILIKE '%q%'`, limit 100, only when the trimmed query has 3+
     characters (the trigram index cannot help below that).

   Queries under 2 characters return no lines: a 1-letter prefix lookup walks
   a large part of the GIN index. Candidates are ranked with the formula of
   `web_search_lines` (ts_rank + substring bonus + word_similarity, then
   battle views). Prototype on live: 10 ms warm, under 0.5 s cold for `a`,
   `lo`, `ang`, `tugma`, `pasabog` and `kalaban`, with a few hundred buffers.
   *Trade-off*: the best line among very many matches can be missed. Exact
   word matches go first to soften this.

2. **`lyric_words(id int identity, word text collate "C" unique)` plus
   `battle_lyric_words(battle_id pk → battles on delete cascade, word_ids
   int[])` with a GIN index on `word_ids`.** With the C collation,
   `word LIKE 'tug%'` is a btree range scan over the dictionary. A battle
   matches a query word when `word_ids && array(<ids of words with that
   prefix>)`, which the GIN index answers without touching lyric pages.
   Measured on live: 19 MB + 22 MB, and a two-word lookup takes 10 ms.
   Query words come from `[[:alnum:]]+`, so they never contain `%` or `_`.
   *Rejected*: `battle_words(word, battle_id)` with a covering primary key,
   about 200 MB for 1.5M rows (the text battle id is 40 bytes); a tsvector per
   battle (prefix recheck loads every large TOASTed vector).

3. **Kept current by `battles_sync_lines`.** After rebuilding a battle's
   lines it inserts new words into `lyric_words` (`on conflict do nothing`)
   and upserts the battle's `word_ids`; without verses it deletes the row. The
   dictionary only grows; a word no battle uses any more is harmless. Both
   tables have RLS on, no policies and no client grants, like `battle_lines`:
   only definer functions read them.

4. **`web_search_battles`: verse tier via the word index, 3+ characters
   only.** A battle qualifies when every query word's prefix set overlaps its
   `word_ids`. Scores, sorting, paging and `totalHits` work as before.

5. **`web_omnisearch`** calls `web_quick_search_lines(p_query, 8)` for
   `verses`, plus the emcee, event and (now cheap) battle searches.

6. **`web_search_lines` is revoked from `anon` and `authenticated`.** It
   promises real totals, which means counting every match, and nothing in the
   apps calls it. Its offset is also capped at 1,000. Revoking is a stronger
   bound than a minimum length or offset cap on a public endpoint.

7. **No function-level `statement_timeout`.** A `SET` clause on a function
   does not shorten the statement already running, so it would not bound the
   call. The role timeout applies to PostgREST requests; bounding the work
   per call is the fix.

8. **One migration, `<ts>_faster_site_search.sql`.** It sets
   `statement_timeout = 0` locally for the backfill (about 55 s on live).

## Risks / Trade-offs

- [Verse results are a sample when matches are many] → Exact words come
  first; the battle page shows all of a battle's lyrics.
- [Battle verse matching is looser: words may come from different lines]
  → Written into the battle-browsing spec.
- [Each verse save does more work] → One array row and a few dictionary
  inserts, in the same transaction as the line rebuild.
- [Cold cache variance on small compute] → Measure again after applying,
  with queries not run before.

## Migration Plan

1. Add the migration and its checks; `npm run test` (PGlite replay).
2. Apply with `npx supabase db push --db-url <session pooler URL>` from
   `supabase/`.
3. Time `web_omnisearch` over HTTPS as `anon` and check `explain analyze` of
   `web_search_battles` for `lo` and `sak` (no `battle_lines` reads).
4. Rollback: a forward migration that restores the previous function bodies
   (from `20261206001000_slim_battle_lines.sql` and
   `20261202000300_web_functions.sql`), the previous `battles_sync_lines`,
   the `web_search_lines` grants, then drops the two tables.

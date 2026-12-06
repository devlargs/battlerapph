# Proposal

## Why

Issue #14. The public search functions are callable by `anon` straight from the
browser and do seconds of disk-bound work per call. `pg_stat_statements` shows
`web_omnisearch` at 3.2 s mean (7.9 s max) and `web_search_lines` up to 1.2 s.
A handful of parallel callers saturates the Nano instance and takes the whole
site down. The battle and verse-line searches are the cause: both read every
lyric line that matches the query (534k lines, about 190 MB with indexes, with
about 224 MB of cache), and most of those reads go to disk. A short query
such as `lo` matches tens of thousands of lines.

## What Changes

- The search box's verse results come from a bounded set of candidate lines:
  exact word matches first, then word-prefix matches, then (for queries of 3+
  characters) substring matches. Only that set is ranked. A new
  `web_quick_search_lines` function does this, and `web_omnisearch` calls it.
  Queries under 2 characters return no verse lines (the server enforces this,
  not only the client).
- A compact lyric word index: `lyric_words` (each distinct lyric word once,
  with an int id) and `battle_lyric_words` (one row per battle with the int
  array of its word ids, GIN-indexed). The verse-rebuild trigger keeps both
  current, and the migration fills them from the existing lines. About 41 MB
  in total, measured on the live data (a `(word, battle_id)` table would be
  about 200 MB and push the database near the 500 MB cap, issue #13).
- Battle search matches on lyrics through that index instead of reading lyric
  lines, and only when the query has at least 3 characters. Shorter queries
  still match names, slugs, hashtags, participant aliases and close spellings.
- A battle matches on lyrics when every query word starts some word anywhere
  in its lyrics. Before, all query words had to be in the same line.
- `web_search_lines` (unbounded scan plus a full count; no client calls it)
  is no longer executable by `anon` or `authenticated`, and its offset is
  capped at 1,000.
- Result shapes stay the same; no client code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-search`: adds a response-time requirement and states that verse
  results are the best of a bounded candidate set, need at least 2 characters,
  and carry no total count.
- `battle-browsing`: adds a verse-text matching requirement (3+ characters;
  every query word starts a word anywhere in the battle's lyrics).

## Impact

- `supabase/supabase/migrations`: one new migration (tables, backfill, trigger
  function, new and replaced search functions, grants). Applied to the hosted
  project.
- `tools/src/migration-checks/site-search.mjs`: new checks; existing checks
  that called `web_search_lines` as `anon` move to the owner role.
- `supabase/CHANGELOG.md`, `supabase/CLAUDE.md`, `apps/web/CLAUDE.md`.
- Storage: about 41 MB. Saving a battle's verses rewrites one array row and
  adds any new words to the dictionary.

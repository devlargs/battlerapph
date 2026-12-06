# Design

## Context

Live sizes (2026-12-06): `battle_lines` has 534,021 rows. The heap is 166 MB,
and the `search` tsvector accounts for 63 MB of it (versus 21 MB for `text`).
The indexes are `pkey` 60 MB, `text_trgm` 54 MB, `uid` 45 MB and `search`
26 MB. Readers:

- `web_find_line` and the `line_annotations_guard` trigger look up by
  `battle_id` and `uid`.
- `web_search_lines` uses `search @@ tsq OR text ILIKE pattern` and ranks with
  `ts_rank(search, tsq)`.
- `web_search_battles` builds its verse tier from `search @@ tsq`.

## Goals / Non-Goals

**Goals:** reclaim about 105 MB without changing any search result.

**Non-Goals:** query speed (the `faster-site-search` change covers that),
changes to the trigram index, a Pro-plan decision, and size alerting. Alerting
would need a secret in CI and has its own tracking issue.

## Decisions

1. **Drop the `uid` btree; add no `(battle_id, uid)` index in its place.** Every
   uid lookup also filters on `battle_id`. The PK's leading column narrows that
   to one battle's lines (about 400 at most), and the filter on `uid` is
   trivial. A composite index would cost about as much as the one being
   dropped.
2. **Expression GIN index instead of a stored tsvector.** The GIN index keeps
   the `@@` lookup indexed. Only `ts_rank` on matched rows recomputes
   `to_tsvector`, and that is cheap for one line. The expression
   `to_tsvector('simple'::regconfig, speaker || ' ' || text)` matches the old
   column exactly, because both columns are `not null`, so the old
   `coalesce` was a no-op. Rejected alternative: dropping full text and keeping
   only trigram. That changes the "word starts with" matching the spec
   requires.
3. **`vacuum full` by hand after the push, not in the migration.** A dropped
   column's bytes stay in the heap until the table is rewritten, and `vacuum`
   cannot run inside the migration transaction. The table is small enough
   that the exclusive lock lasts seconds.

## Risks / Trade-offs

- [`ts_rank` now computes the tsvector per matching row] → Time the verse
  searches before and after on the live DB. Expect them to stay within noise.
- [The planner must match the expression exactly to use the index] → The
  functions use the identical expression, and the post-apply `EXPLAIN` shows
  `battle_lines_search_expr_idx`.
- [`vacuum full` locks `battle_lines`] → It takes seconds at this size, and
  only verse search waits.

## Migration Plan

`npx supabase db push`, then `vacuum full analyze public.battle_lines;`.
Rollback is a new migration that re-adds the column and index. No data is
lost: `battle_lines` is derived from `battles.verses`.

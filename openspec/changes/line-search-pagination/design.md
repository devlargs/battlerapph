# Design

## Context

`battle_lines` holds about 534k lines (194 MB of a 312 MB database on the
Free plan). Issue #14 bounded every public search: the box's verses come from
`web_quick_search_lines` (top 8 of a capped candidate set) and the full,
counting `web_search_lines` is owner-only. Measured on production, counting
the 5,529 lines that contain `tangina` takes 39 ms warm but 2.4 s cold
(heap reads), and common words are far worse, so neither counting nor ranking
every match per request is acceptable.

## Goals / Non-Goals

**Goals:** every matching line reachable page by page; bounded work per call;
cheap totals.

**Non-Goals:** relevance ranking across all matches; numbered pages / a
separate search results route; showing emcee names for lines
(`line-search-speaker-names`).

## Decisions

- **Battle-first keyset paging.** `web_search_verse_lines(p_query,
  p_after_battle_id, p_after_line_id, p_limit)` finds candidate battles through
  the existing word index (`battle_lyric_words`, GIN on `word_ids`; one `&&`
  per query word, prefix word ids looked up by range), orders them by
  `youtube_views desc, id`, and walks them in a plpgsql loop reading only
  their lines through the `battle_lines` primary key, keeping lines whose
  `to_tsvector('simple', text)` matches the prefix query. It stops at
  `p_limit` lines (max 50) or after 30 battles, and returns
  `{ hits, nextCursor }` where the cursor is the last (battle, line) visited.
  Alternative rejected: offset paging over ranked matches — needs every match
  per call.
- **Totals from a per-word line count.** `lyric_words.line_count` = lines whose
  text contains the word, kept by statement-level triggers on `battle_lines`
  (transition tables, so cascades from a deleted battle are counted too).
  One-word total = sum over words with that prefix (an upper bound when a line
  holds two such words, so shown as "about"). Battle total = count of
  candidate battles (GIN). Both only on the first page. Alternative rejected:
  capped `count(*)` — cold reads still cost seconds.
- **Text only.** Matching ignores the speaker label because it is hidden.
- **Web**: the dialog keeps `web_omnisearch` for emcees, battles, events and
  drops its `verses` from the UI; Lines come from a `useInfiniteQuery` over the
  new function. `web_omnisearch` is unchanged for other clients.

## Risks / Trade-offs

- [Views change between pages] → cursor stores battle id, current views are
  re-read; a battle whose views jump may be skipped or repeated once. Accepted.
- [Multi-word queries where words sit in different lines] → a page can return
  fewer than 20 lines (30-battle cap) while `nextCursor` is still set; the
  control stays until the cursor is null.
- [Concurrent saves updating the same `lyric_words` rows] → row locks; saves are
  rare admin actions.

## Migration Plan

New migration backfills `line_count` (one pass over `battle_lines`, as the word
index migration did), then installs triggers and the function. Rollback: the
web can fall back to omnisearch verses; the column and function are additive.

# Proposal

## Why

The database is 417 MB of the 500 MB Free-plan cap, and `battle_lines` with
its indexes is 352 MB of that (issue #13). Past the cap the project goes
read-only and admin writes fail. About a third of `battle_lines` is storage
that no query needs in its current form.

## What Changes

- Drop `battle_lines_uid_idx` (45 MB). Every lookup by `uid` also filters
  on `battle_id`, so the primary key `(battle_id, line_id)` already narrows it
  to one battle's lines.
- Drop the stored generated column `battle_lines.search` (63 MB of the
  166 MB heap) and its GIN index. Replace them with a GIN expression index
  on the same `to_tsvector('simple', speaker || ' ' || text)`, and have
  `web_search_battles` and `web_search_lines` match on that expression.
  Results and ranking stay the same.
- Rewrite the table once on the hosted project (`vacuum full`) so the space
  from the dropped column is actually returned.
- Add a migration check that the dropped index and column stay gone, that the
  expression index exists, and that verse search still finds lines by word
  prefix.

No user-visible behavior changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Verse search keeps the behavior in `site-search` and `battle-browsing`;
only storage changes (`skip_specs: true`).

## Impact

- New migration in `supabase/supabase/migrations`; `create or replace` of
  `web_search_battles` and `web_search_lines` (both stay `security definer`).
- `web_find_line` returns the `battle_lines` row type, which loses the
  `search` field. No client reads it.
- New check in `tools/src/migration-checks/`.
- `supabase/CLAUDE.md` data-model note on verses.
- The local `faster-site-search` draft reads `battle_lines.search` to fill
  `battle_words`. It will need the expression instead.
- Expected result: about 105 MB less, so the DB drops from about 417 MB to
  about 310 MB.

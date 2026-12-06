# Design

## Context

Content tables have a `public read` policy for `anon, authenticated` and a
blanket table-level `select` grant. RLS cannot hide columns, so the only way
to stop raw lyric reads while keeping the rest of a battle public is
column-level grants. The web app never reads `battles` or `battle_lines`
directly; it calls `web_*` functions, all `security invoker` with
`search_path = ''`. The admin console reads `battles` with PostgREST,
including `verse` in its list/detail select and `verses, rhyme_tags` in the
verse editor. Sign-up is open, so `authenticated` must be treated like `anon`.

## Goals / Non-Goals

**Goals:** no anon or non-admin caller can pull lyric text in bulk; site and
admin behave as before.

**Non-Goals:** lowering the API's `max_rows` (a dashboard setting, not
reachable from a migration; recommended separately); rate limiting the `web_*`
functions, which already return bounded results.

## Decisions

- **Column grants on `battles`.** `revoke select on public.battles from anon,
  authenticated`, then grant `select` on every other column, computed in a
  `do` block from `information_schema.columns` so the migration does not
  hard-code the list. Withheld: `verses`, `rhyme_tags`, `verse`,
  `verse_clean`. `judging` stays (small, already shown on battle pages).
  Alternative considered: a separate `battle_texts` table — cleaner, but a
  data move and many function rewrites for the same effect.
- **`battle_lines` fully private to clients.** Revoke all privileges from
  `anon, authenticated` and drop its `public read` policy. Only the sync
  trigger (definer) writes it; only definer functions read it.
- **Lyric-reading `web_*` functions become `security definer`** (`alter
  function … security definer`): `web_battle_detail`, `web_recent_battles`,
  `web_search_battles`, `web_search_lines`, `web_omnisearch`, `web_find_line`.
  They already pin `search_path = ''`, read only public content, and do not
  depend on `auth.uid()`, so running as the owner changes nothing but
  privileges. Their output is bounded (one battle, or `web_clamp`ed pages).
- **`admin_battle_texts(p_ids text[])`**, `security definer`, returns `table
  (id, verse, verses, rhyme_tags)`; raises `forbidden` unless `is_admin()` and
  `battle_texts_too_many` above 100 ids. Execute granted to `authenticated`
  only. Being set-returning, the admin can pick columns
  (`.rpc(...).select('id, verse')`), so the list fetches only the transcript.
- **`save_battle` becomes `security definer`** with an explicit `is_admin()`
  check (raises `forbidden`). It reads `select *` / `returning *` whole rows,
  which column grants refuse; the check replaces the RLS gate it relied on.
- **`save_battle_verses`** keeps `security invoker` (RLS still gates the
  update) but sets `rhyme_tags` in a second `update` only when given, so it
  never reads the column.

## Risks / Trade-offs

- [A future column on `battles` is not readable by clients until granted] →
  documented in `supabase/CLAUDE.md`; a check fails if a non-lyric column is
  missing from the anon grant.
- [A future function reading `battle_lines` or lyric columns as invoker fails
  for anon] → the replay checks call the web functions as `anon`; documented.
- [Definer functions bypass RLS] → they only read public content and take no
  caller-controlled table names.

## Migration Plan

Apply the migration with `supabase db push`; deploy admin. Old admin builds
break on the verse editor until redeployed (the site is unaffected). Rollback:
re-grant `select on public.battles, public.battle_lines to anon,
authenticated`.

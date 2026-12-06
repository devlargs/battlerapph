# Design

## Context

The site inserts into `line_annotations` directly with supabase-js. RLS only
checks `created_by = auth.uid()`, the `body` check allows 5,000 characters,
and `web_battle_annotations` returns every row for a battle. Line text lives
in `battle_lines` (rebuilt from `battles.verses` by trigger), keyed by
`(battle_id, uid)`.

## Goals / Non-Goals

**Goals:** cap what one account can write, reject annotations for lines that
do not exist, and bound what a battle page reads, all in the database so the
anon key cannot bypass it.

**Non-Goals:** sign-up abuse (captcha, email confirmation) is tracked
separately. No paging UI for annotations.

## Decisions

- **`before insert or update` trigger instead of an RPC.** The site's insert
  stays as it is and direct REST calls get the same checks. The trigger is
  `security definer` with `search_path = ''`, so it can count rows and read
  `battle_lines` whatever RLS allows. On update it only re-checks the line and
  span when `battle_id`, `line_uid`, `start_index` or `end_index` change, so a
  later lyric edit does not lock an older annotation.
- **Who is limited.** Only callers with `auth.uid()` set who are not
  `is_admin()`. The service role and the import have no `auth.uid()` and skip
  the limits, but they still get the line check on insert.
- **Counting is serialized per user** with
  `pg_advisory_xact_lock(hashtext('line_annotations:' || uid))`, so parallel
  requests cannot all read "29" and slip past the hourly limit.
- **Limits: 30 an hour (rolling, by `created_at`), 500 in total.** That is
  plenty for real use, and one account can then store at most about 0.5 MB.
- **Span check uses UTF-16 length.** The site computes offsets with JS string
  indexes (UTF-16 units). The allowed `end_index` is `char_length(text)` plus
  one for each character outside the BMP (emoji), so a line with emoji is not
  rejected wrongly.
- **Errors.** The line and span failures raise `check_violation` (23514) with
  messages `annotation_line_not_found` / `annotation_span_out_of_range`; the
  site already maps 23514 to "cannot be annotated". The limits raise
  `program_limit_exceeded` (54000) with `annotation_hourly_limit` /
  `annotation_total_limit`; the site maps those to new reasons
  `rate_limited` and `limit_reached`.
- **`body` check** is replaced by `length(trim(body)) between 1 and 1000`.
  Live rows are at most 17 characters long.
- **`web_battle_annotations`** takes the 500 newest by `(created_at, id)`
  and returns them oldest first, the same order as before.

## Risks / Trade-offs

- [A real power user hits 500 in total] → an admin can delete old ones, or
  the constant can be raised in a later migration.
- [A rolling-hour count scans that user's rows] → at most 500 rows per user;
  add an index `(created_by, created_at)` so it stays cheap.

## Migration Plan

New migration `20261206000800_limit_annotation_writes.sql`, replayed by
`npm run test`, then applied to the hosted project with `supabase db push`.
Roll back by a follow-up migration that drops the trigger and restores the
old check and function.

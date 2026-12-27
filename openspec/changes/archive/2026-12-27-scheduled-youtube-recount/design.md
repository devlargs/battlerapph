# Design

## Context

The YouTube key lives only in the edge functions' secrets, so the database
cannot ask YouTube itself. Rows of `battles` are large (48 MB over 1,467 rows)
and row triggers re-derive text on every update, while API calls to the
database stop at 8 seconds.

## Goals / Non-Goals

**Goals:** fresh counts for every battle with no secret to store or rotate.

**Non-Goals:** more than one recount a day; changing the refresh on visit;
view history; any change to the website or the console.

## Decisions

- **`pg_cron` + `pg_net`, not GitHub Actions.** A workflow would need the
  secret key as a new repository secret, and its schedule runs only from
  `main`. Both extensions ship with Supabase.
- **A one-time run id instead of a stored key.** The scheduled function logs a
  run with a random uuid and sends it to the edge function, which claims it.
  An id works once and for 10 minutes. The alternative, the secret key in
  Vault, breaks when the key is rotated.
- **50 battles per save.** Each YouTube call is saved on its own, three at a
  time, so no statement nears the 8-second limit and a failure loses only its
  own group.
- **A save names the video it counted**, and is dropped if the battle's first
  link changed in between.
- **19:00 UTC (3:00 AM in the Philippines)**, the quiet hours.
- **Extensions are created only where available**: the test replay (PGlite)
  has neither, so it stubs `cron.schedule` and `net.http_post` and checks what
  they were given.

## Risks / Trade-offs

- [The function's address is written in the migration] → It is public already.
  A local stack would call the hosted function with a run it does not know and
  get 403.
- [A run fails] → The log shows a run with no finish time; the refresh on
  visit still works and the next day's run catches up.

## Migration Plan

Deploy the edge function, then push the migration, then start one run by hand
and check the log. Rollback: `select cron.unschedule('youtube-recount')`.

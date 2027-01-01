# Design

## Context

- The `youtube` edge function holds `YOUTUBE_API_KEY` and already has
  `recount(service, battles)`, used by the daily `pg_cron` recount. It saves
  through `save_youtube_recount()`, which skips a battle whose video changed
  meanwhile; a trigger keeps `updated_at` when only counts change.
- `watch-youtube-uploads.yml` already calls the function hourly with the repo
  secret `SUPABASE_SECRET_KEY`.
- `web_featured_battle()` returns the featured battle of the current month in
  Philippine time and is granted to `service_role`.

## Goals / Non-Goals

**Goals:** reuse the existing recount path, with no migration and no new secret.

**Non-Goals:** replacing the daily recount, which still covers every battle.

## Decisions

### 1. A `featured` action, not `refresh` with a slug
`refresh` allows one attempt per battle per 24 hours even for the secret key,
so it cannot run often. The action refuses callers without the secret key,
sharing one check with `uploads`.
- *Alternative:* a script in the workflow with its own YouTube key. That needs
  a checkout and a second copy of the key.

### 2. The month comes from `web_featured_battle()`
The home page reads the same function, so both always mean the same battle.

### 3. Every 30 minutes, at :07 and :37
YouTube's own public counts move in steps, so more often gains little. The
minutes avoid the top of the hour, when GitHub delays schedules most, and the
uploads check at :17.

### 4. Nothing stored is an error
`recount()` returns 0 when YouTube fails, so the action answers 502. `curl`
retries twice, then the run fails and gets reported. The step checks `success` in
the answer with `jq`, because some curl versions (8.14.1) exit 0 on an HTTP
error when `--retry` is set.

## Risks / Trade-offs

- [GitHub may start scheduled runs late or skip one] → the next run catches up,
  and the daily recount stays as a fallback.
- [A featured video made private fails every run and keeps commenting on one
  issue] → intended: the home page is featuring a video nobody can watch.
- [Schedules run from `main` only and pause after 60 days without repo
  activity] → noted in the root `CLAUDE.md`.

## Migration Plan

1. Deploy the `youtube` function.
2. Push the workflow. It starts once it is on `main`.

To roll back, disable the workflow.

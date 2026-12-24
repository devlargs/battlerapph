# Design

## Context

`youtube` runs with `verify_jwt = false`. `refresh` was limited to admins and the secret key, and used `battles.youtube_stats_updated_at` both as the 24-hour lock and as the "Counted" date. The archive has 1,377 battles, one video each. A refresh costs one YouTube unit out of 10,000 a day, a quota shared with the admin console. Any update of `battles` bumps `updated_at`, which the sitemap publishes.

## Goals / Non-Goals

**Goals:** fresh counts on visited battles; a hard ceiling on what anonymous callers can spend or write.

**Non-Goals:** real-time counts; proving that a caller is human.

## Decisions

**Limits live in one database function.** `claim_youtube_refresh(slug, ip, trusted)`, callable by the service role only, answers `claimed`, `fresh`, `limited`, `no_video` or `not_found`. Checking and recording happen under one advisory lock, so parallel requests cannot pass a limit together. An untrusted caller that finds the lock taken is answered `limited` instead of queueing, so a flood cannot pile up database connections. Counters in the edge function were rejected: instances share no memory.

**A private attempts table**, `youtube_refresh_attempts`, one row per battle. Separating attempts from `youtube_stats_updated_at` keeps the "Counted" date true when YouTube fails. The table is closed to clients (RLS on, no policy, no grants). Addresses are blanked by the first claim made more than an hour after they were stored.

**The address** comes from `clientIp`, which reads headers the gateway sets and a client cannot forge. IPv6 is grouped by /64, since one customer owns a whole /64. Callers with no readable address share one allowance rather than skipping the limit.

**The daily ceiling** (2,000) covers what the per-address limit cannot: many addresses at once. It leaves 8,000 units for the admin console. Secret-key callers skip the hourly and daily limits but are counted.

**No reCAPTCHA.** It would load Google's script on every battle page and cost a verification call per view, to protect one quota unit.

**Secret-key check only for tokens shaped like one.** Verifying a key calls the Auth API; doing it for each visitor would itself be a cost to abuse.

**The page only asks when needed.** It compares the counted date with the clock and calls nothing when under 24 hours. The call runs in the browser after render, as a query, so it never delays the page and is made once per visit. Failures are silent and leave the stored numbers. A `fresh` answer returns the stored counts, so a page served from cache catches up too.

**Last-updated date.** A trigger restores `updated_at` when a write with no user changed only views, likes and the counted date.

## Risks / Trade-offs

- An attacker can use up the daily ceiling → visitors see counts up to a day or more older; nothing else is affected, and the total number of battles bounds it further.
- Visitors behind one shared address can reach 30 an hour → later visitors trigger the recount instead.
- A caller can make the service recount a battle nobody opened → that is a correct recount.

## Migration Plan

Apply the migration, then deploy `youtube`, then ship the website. The previous site never calls `refresh`, so each step is safe alone. Rollback: redeploy the previous function; the table and trigger can stay.

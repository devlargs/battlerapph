# Design

## Context

`submit` (`verify_jwt = false`) reads the body, verifies reCAPTCHA, then for `contact` counts the IP's rows in the last hour (5 max) and inserts; `feedback` has no limit. `clientIp` takes the first `x-forwarded-for` entry. On the hosted project (probe function deployed and deleted on 2026-12-06), the gateway replaced a client-supplied `x-forwarded-for`, dropped `x-real-ip`, and set `cf-connecting-ip` and `sb-forwarded-for` to the real address; Cloudflare refused a request that supplied `cf-connecting-ip` itself (error 1000). Deno is not installed locally and CI does not run the edge functions; PGlite replays migrations and runs SQL checks.

## Goals / Non-Goals

**Goals:** feedback limits; no siteverify for invalid or over-limit requests; a limit that holds under concurrency; an IP that cannot be forged; indexed limit queries.

**Non-Goals:** retention or purge of inbox rows; a CAPTCHA provider change; client changes.

## Decisions

- **Limits live in SQL.** `public.submission_limit(p_kind text, p_ip text, p_user uuid) returns text` returns null or an error key (`contact_ip_limit`, `feedback_user_limit`, `feedback_ip_limit`). Execute is granted to `service_role` only. The function calls it before siteverify, so the PGlite checks cover the real rule rather than a copy of it in TypeScript.
- **Trigger backstop.** `public.submissions_guard()`, a `before insert` trigger on `contacts` and `feedbacks`, takes `pg_advisory_xact_lock` on the IP (and user for feedback) and raises the same key with SQLSTATE 54000 (the `line_annotations_guard` pattern). The edge function maps 54000 to 429. A count-then-insert in the function alone could be raced.
- **Limits:** contact 5/hour/IP (unchanged); feedback 10/hour/user and 30/hour/IP. A blank or null IP skips the IP limit; the user limit always applies to feedback.
- **Order in the function:** body → kind → every field validated → (feedback) caller resolved, 401 if signed out → `submission_limit` → siteverify → insert. Over-limit requests are logged with `console.warn` so the "no siteverify" path is visible in function logs.
- **IP order:** `cf-connecting-ip`, `sb-forwarded-for`, first `x-forwarded-for` entry, `x-real-ip`. The last two only matter on a local stack.
- **Indexes:** `contacts (ip_address, created_at desc)`, `feedbacks (ip_address, created_at desc)`; `feedbacks (created_by, created_at desc)` already exists.

## Risks / Trade-offs

- Users behind one NAT share the 30/hour feedback IP limit; generous enough for the site's traffic.
- Resolving the caller for feedback is an Auth call before the captcha; it is cheap and unbilled, and signed-out callers are refused there.
- The edge function itself cannot be run in CI; it is checked by deploying it to the hosted project and calling it.

# Proposal

## Why

Issue #16: the `submit` edge function (contact messages and page feedback) lets one signed-in account post unlimited 10,000-character feedback rows, and it calls reCAPTCHA siteverify before any cheap check. That fills the 500 MB database and the admin inbox, and every junk request costs a reCAPTCHA assessment. The function is not deployed yet, so this is the time to close the gaps.

## What Changes

- Feedback gets a rate limit: 10 per hour per signed-in user and 30 per hour per IP address. Going over answers 429 "Too many messages. Please try again later."
- The contact limit (5 per hour per IP) and the new feedback limits are checked **before** the reCAPTCHA call, after the request body has been validated. A request that is over the limit, or malformed, never reaches siteverify.
- The limits are enforced by the database too: an insert trigger on `contacts` and `feedbacks` raises SQLSTATE 54000 when a limit is reached, so concurrent requests cannot slip past the check in the function.
- The client IP comes from `cf-connecting-ip`, then `sb-forwarded-for` (both set by the hosted gateway and not settable by a client; checked on the hosted project on 2026-12-06), and only then the first `x-forwarded-for` entry (local stack).
- New indexes `contacts (ip_address, created_at)` and `feedbacks (ip_address, created_at)` so the limit counts read a small index range.
- Not in this change: a retention policy for archived contacts and resolved feedback. Approved feedback feeds the "previous editors" credit, and deleting inbox data automatically needs a decision from the owner and a scheduler (no `pg_cron` in the project today).

## Capabilities

### New Capabilities

### Modified Capabilities
- `feedback-and-contact`: the submission service checks validation and rate limits before reCAPTCHA; content feedback gains per-user and per-IP hourly limits.

## Impact

- `supabase/supabase/functions/submit/index.ts`, `supabase/supabase/functions/_shared/http.ts` (`clientIp`).
- New migration in `supabase/supabase/migrations/` (limit function, trigger, indexes) and a check in `tools/src/migration-checks/`.
- `supabase/CLAUDE.md`, `supabase/CHANGELOG.md`.
- No client change: neither app calls `submit` yet.

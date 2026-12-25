# Proposal

## Why

On 2026-12-24 a contributor sent 10 corrections within an hour and was then refused with "Too many messages. Please try again later." Ten an hour is far below what someone correcting a battle's lyrics sends, and the app depends on contributors.

## What Changes

- Feedback limit per user goes from 10 to 100 an hour.
- Feedback limit per IP address goes from 30 to 500 an hour, because mobile networks and venues put many people behind one address.
- Uploaded avatar pictures (up to 2 MiB each) keep today's numbers as their own limit: 10 an hour per user, 30 an hour per IP address. Reaching it does not block other feedback.
- Contact messages stay at 5 an hour per IP address.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: the content feedback limits, and a separate limit for uploaded pictures.
- `lyric-corrections`: the scenario that names the hourly limit.

## Impact

- `supabase`: one migration (`submission_limit`, `submissions_guard`), the `submit` function, `CLAUDE.md`.
- `tools/src/migration-checks/submission-limits.mjs`.
- No change to the web, admin or mobile code; the 429 answer stays the same.

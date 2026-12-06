# Proposal

## Why

Issue #18: the `youtube` edge function's `refresh` action needs no authentication, so any script can spend YouTube Data API quota and function invocations by refreshing every battle each day. Nothing on the website calls it. The admin-only `stats` action also sends every id in one YouTube call, but YouTube accepts at most 50 ids per call, so a large batch silently returns zero.

## What Changes

- **BREAKING**: `refresh` only accepts admins (role admin/superadmin) or a caller holding the project's secret (service-role) key. A caller who is not signed in gets 401, and a signed-in non-admin gets 403. The once-a-day-per-battle limit stays.
- `stats` asks YouTube for at most 50 ids per call and adds up the results, so batches of more than 50 videos return correct totals.
- `stats` rejects more than 100 links with 400.
- The backfill tool (`npm run backfill:video-details`) calls `refresh` with the secret key instead of the anon key.

## Capabilities

### New Capabilities

### Modified Capabilities
- `youtube-integration`: "Public daily refresh" becomes an admin/secret-key daily refresh, and "Fetch combined counts" gains the 50-ids-per-call batching and the 100-link cap.

## Impact

- `supabase/supabase/functions/youtube/index.ts` (+ a new pure helper module), `supabase/supabase/functions/_shared/http.ts`
- `tools/src/backfill-video-details.mjs`, `tools/package.json` (a node test for the helpers)
- `supabase/CLAUDE.md` function table, `supabase/CHANGELOG.md`
- No web or admin code change: no web code calls `refresh`, and admin `stats` calls send only a battle's own links.

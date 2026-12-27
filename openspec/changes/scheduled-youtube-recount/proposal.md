# Proposal

## Why

A battle's YouTube counts are only refreshed when someone opens its page, so
battles nobody visits go stale, and with them every list, "most viewed" order
and emcee total built on the stored counts.

## What Changes

- Once a day, at 3:00 AM Philippine time, the backend recounts every battle
  that has a video, visited or not.
- The run asks YouTube for 50 videos per call: about 30 calls for today's
  1,467 battles, of the 10,000 daily units.
- Besides the counts, the run records the publish time, the duration and, where
  it was never checked, whether the large thumbnail exists. The refresh on
  visit records these today, and it will rarely run once counts stay fresh.
- Each run is logged (started, finished, battles counted) for the owner.
- The refresh on visit stays as it is and covers a missed run.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `youtube-integration`: adds the daily recount of every battle.

## Impact

- `supabase`: one migration (`pg_cron` and `pg_net`, both bundled with
  Supabase; a private run log; three functions), a `recount` action in the
  `youtube` edge function.
- `tools`: migration and function checks.
- No new environment variable, secret or third-party service. No app change.

# Proposal

## Why

Battle pages tell search engines a video's `uploadDate` is the event date (when the battle happened, not when the video went up) and leave `uploadDate` out entirely when the event has no date. `uploadDate` is required for Google video rich results, so those battles are ineligible and show as errors in Search Console (issue #7). There is also no `duration`.

## What Changes

- Battles store the first video's YouTube publish time and duration.
- The YouTube service's public refresh saves the publish time and duration alongside the counts, and fills them in for a battle that has none even when the counts cannot be fetched.
- Changing a battle's first video clears the stored publish time and duration so stale values are never shown.
- The battle detail data the website reads includes the publish time, the duration and when the battle was added.
- The video structured data uses the publish time as `uploadDate`, falling back to the event date and then to when the battle was added, so `uploadDate` is always present; it adds `duration` (ISO 8601) when known.
- Existing battles are backfilled once by triggering the refresh for each.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: battle video structured data always carries `uploadDate` (publish time, else event date, else date added) and carries `duration` when known.
- `youtube-integration`: the public daily refresh also records the video's publish time and duration.

## Impact

- New migration: two columns on `battles`, a trigger clearing them when the first video changes, `web_battle_detail` returns them plus `createdAt`; checks in `tools/src/migration-checks/web.mjs`.
- `supabase/supabase/functions/youtube/index.ts` (refresh action), redeployed.
- `apps/web`: battle detail type, `lib/seo/battle-seo.ts`, `lib/seo/json-ld.ts`, new unit test in `lib/seo`.
- No new environment variables or dependencies (reuses `YOUTUBE_API_KEY`).

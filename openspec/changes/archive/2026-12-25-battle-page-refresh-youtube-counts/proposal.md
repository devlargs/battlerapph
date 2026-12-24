# Proposal

## Why

The battle page shows YouTube views and likes with the date they were counted, but nothing on the site ever recounts them. Only an admin saving the battle or a hand-run script does, so every battle's counts go stale. The `refresh` action was closed to visitors in issue #18 because it had no limit per visitor; that issue allows opening it again once it has one.

## What Changes

- Opening a battle page whose counts are more than 24 hours old asks the server to recount them, and the page shows the new numbers without a reload.
- **BREAKING (spec)**: the YouTube service's `refresh` accepts callers without a session, reversing "Caller is not signed in → 401" and "Caller is not an admin → 403".
- Abuse limits, decided in the database before YouTube is asked: one attempt per battle per 24 hours, 30 refreshes an hour per visitor address, 2,000 a day for the whole site.
- The caller only names a battle. The numbers always come from YouTube, never from the caller.
- A failed attempt no longer changes the "Counted" date.
- A recount alone does not change a battle's last-updated date, so the sitemap does not report every visited battle as edited.

Out of scope: a refresh button, recounting on lists or in watch mode, the mobile app, counting more than once a day, and scheduled recounts of battles nobody opens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `youtube-integration`: who may refresh, the limits, and what the answer carries.
- `battle-detail`: the page recounts old counts when opened.
- `seo-and-sitemap`: a recount is not a content update.

## Impact

- `supabase/`: one migration (attempts table, claim function, trigger), the `youtube` function.
- `packages/data`: the refresh call and its query options.
- `apps/web`: the battle page's data hook.
- `tools/`: migration and function checks.
- YouTube quota: at most 2,000 of the 10,000 daily units. No new dependency or environment variable.

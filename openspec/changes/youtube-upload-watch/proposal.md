# Proposal

## Why

FlipTop posts new battles on YouTube (@fliptopbattles) every week. Admins
only find out by watching the channel themselves, so a battle that nobody
noticed can stay off the site for a long time. The console should keep its
own list of recent FlipTop battle uploads that are not on the site yet.

## What Changes

- A scheduled GitHub Actions workflow, **Watch YouTube uploads**, runs every
  hour (and by hand). It reads the public upload feed of the FlipTop channel
  (`UCBdHwFIE4AJWSa3Wxdu7bAQ`, no API key or quota) and keeps the videos
  whose title has the word "vs" (`vs`, `vs.`, any case, as a whole word). It
  stores each new one once.
- A new table, `youtube_uploads`, holds the video id, title, channel,
  publish time, thumbnail, when it was first seen, and whether an admin
  dismissed it. Only admins can read it and only admins can dismiss or
  restore an upload. Only the workflow (secret key) can add uploads.
- A new admin page, **New Uploads** (`/admin/new-uploads`), lists the uploads
  that no battle uses yet, newest first. An upload leaves the list as soon as
  a battle with that video exists, so nobody has to tick it off. Each row has
  **Add battle**, which opens the battle form prefilled with the video URL and
  the title's battle name, and **Dismiss**, for an upload that is not a battle
  to add. There is a "Show dismissed" switch with **Restore**. The nav label
  shows how many are waiting.
- `report-workflow-failures.yml` also watches the new workflow.

## Capabilities

### New Capabilities
- `upload-watch`: finding new battle uploads on watched YouTube channels and
  listing in the admin console the ones not added as battles yet.

### Modified Capabilities
<!-- none: battle-management's create form gains prefill values, but its requirements are unchanged -->

## Impact

- `supabase`: one migration (`youtube_uploads` table, RLS, and a
  security-invoker view or RPC of pending uploads matched against
  `battles.youtube_id` and `youtube_video_urls`), with a check in
  `tools/src/migration-checks/youtube-uploads.mjs`. CHANGELOG entry.
- `tools`: `src/watch-youtube-uploads.mjs` (fetch, parse, filter, upsert) with
  a `node --test` test of the feed parser and title filter, added to the tools
  `test` script.
- `.github/workflows`: the new `watch-youtube-uploads.yml`, plus the list in
  `report-workflow-failures.yml`. It needs a **new repo secret,
  `SUPABASE_SECRET_KEY`**, which the owner adds by hand.
- `apps/admin`: `src/api/youtubeUploads.ts`, the New Uploads page, a route and
  a nav item with a count, create-prefill support in the battle store/drawer,
  tests and a CHANGELOG entry.
- No web or mobile changes. No new npm dependency (the feed is parsed with a
  small regex parser).

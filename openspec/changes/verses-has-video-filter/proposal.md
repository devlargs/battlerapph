# Proposal

## Why

Admins write or generate transcripts from a battle's video. On the Verses page,
the status "Empty" also lists battles whose video is not out yet, which cannot be
worked on. There is no way to list only the empty battles that have a video.

## What Changes

- **Advanced filters** on the Verses page gets a **Has video** switch that lists
  only battles with a YouTube video. With the status "Empty" it gives the
  transcripts that can be done now.

Out of scope: a "No video yet" switch on the Verses page; the Battles page has one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the Verses list can be filtered to battles with a video.

## Impact

- `apps/admin`: the battle list query, the Verses page, its store and table,
  tests and changelog.
- No migration, dependency or environment variable: a battle has a video exactly
  when its `youtube_id` is set.

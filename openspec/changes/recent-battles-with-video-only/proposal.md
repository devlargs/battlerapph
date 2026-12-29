# Proposal

## Why

"Most recent" on `/battles` opens with the newest event's battles, and those usually have no video yet. The page then reads as a list of "No video yet" rows instead of battles people can watch.

## What Changes

- `/battles` sorted by "Most recent" lists only battles that have a video. Battles with no video are left out of that sort, its pages and its total.
- "Most viewed", the league filter on its own, search, and every other list on the website still keep battles with no video, as before.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `battle-browsing`: "Battles without a video in lists" now excludes the "Most recent" sort; a new requirement says that sort lists only battles with a video.

## Impact

- `web_search_battles` (new migration): when `p_sort = 'recent'`, only battles with a YouTube id match. No signature change, so no app code changes.
- `tools/src/migration-checks`: a check for the new filter.
- SEO: the recent sort is a sort of `/battles`, which keeps its canonical. Battle pages, the sitemap and structured data are not affected.

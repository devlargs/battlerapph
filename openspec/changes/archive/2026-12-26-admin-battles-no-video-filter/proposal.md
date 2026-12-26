# Proposal

## Why

Battles can now be recorded before their video is released. The Battles page
marks them "No video yet", but an admin cannot list them, so it is easy to
miss the ones whose video has since come out.

## What Changes

- The Battles page's **Advanced filters** panel gets a second switch,
  **No video yet**, that lists only battles without a YouTube video.
- It combines with "No winner yet", the search and All/Complete/Incomplete, and
  Clear Filters turns it off.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: the Battle list can be filtered to battles with no video.

## Impact

- `apps/admin`: `src/api/battles.ts`, the Battles store, page and table.
- Promo battles are included, since they need a video too.
- No migration, dependency or environment variable.

# Proposal

## Why

The battle page shows the video, two emcee cards, judges and the transcript, but leaves out facts the archive already holds for nearly every battle: the venue (every battle's event has one, with address and province), YouTube views, likes, upload date and length (1,254 of 1,377 battles), the format, the result, and everyone in a team battle (75 two-on-two battles and more only ever show their first two emcees). As the Battle Rap PH wiki, the page should show the whole record, not only the transcript.

## What Changes

- A "Battle facts" panel, like a wiki infobox, on the battle page with:
  - match facts: format (1 vs 1, 2 vs 2…), promo battle, league, event, date, venue (linking to the venue page) with its address and province / region, and every emcee in the battle;
  - result: the winner or winners, masked while Hide results is on;
  - video facts: YouTube views, likes, the date those counts were taken, upload date, length, and a "Watch on YouTube" link (plus any extra videos);
  - transcript facts: number of rounds, lines, verse breakdowns and references, or that there is no transcript yet.
- Facts the archive does not have are left out instead of showing blanks.
- `web_battle_detail` also returns the likes, the counts' date and the venue's address, province and region.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: adds the battle facts requirements (match facts, result, video facts, transcript facts).

## Impact

- `supabase/`: one migration replacing `web_battle_detail` with the extra fields, a check in `tools/src/migration-checks/`, `supabase/CHANGELOG.md`.
- `packages/data`: `BattleDetail` type gains `youtubeLikes`, `youtubeStatsUpdatedAt` and `venue`.
- `packages/utils`: a video-length formatter (`h:mm:ss` / `m:ss`) and a long date formatter if none exists.
- `apps/web`: a pure facts builder in `lib/` with tests, the facts panel in the battle page, `CHANGELOG.md`.

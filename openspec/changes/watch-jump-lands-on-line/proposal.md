## Why

In watch mode, clicking an emcee under "Speaking" (or a round, or a bar) does not bring the visitor to that line. Two faults, reproduced on GL vs Vitrum:

- The lyrics scroll only while the player reports "playing". A jump makes the video buffer, so the lyrics stay where they were.
- For a moment after a jump the player still reports the old position. The highlight goes to the new line, then snaps back to the old one.

Plain view never scrolls on a jump at all.

## What Changes

- A click on a round, an emcee or a bar in the watch navigation scrolls the lyrics to that line at once, in synced and plain view, whether the video is playing, paused or buffering, and even just after a manual scroll.
- After a jump, the old position the player still reports is ignored until the video arrives at the new one.
- A jump made before the video has loaded is applied once it is ready.

Out of scope: the mobile app, and how the lyrics follow normal playback.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-watch-mode`: adds how a jump from the navigation lands on its line.

## Impact

- `apps/web/src/hooks/use-youtube-player.ts`, new `apps/web/src/lib/watch-seek.ts`
- `apps/web/src/components/watch-sidebar/LyricsSidebar.tsx`, `LyricsNavigationBar.tsx`
- No data, API or dependency changes.

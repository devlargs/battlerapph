# Proposal

## Why

The web battle player reads the video position every 250 ms and stores it in page state, so the whole battle page (transcript, judges, related battles) and the whole watch page redraw four times a second while a video plays, although neither page shows the time (issue #25). That wastes CPU and battery and makes phones stutter on the most-viewed page.

## What Changes

- The player keeps the playback position out of page state. Pages read it on demand or subscribe to position updates; only the part that follows playback (the watch-mode lyrics) redraws as the video plays.
- The video length is stored only when it changes, not on every tick.
- The watch page reads the position through the player instead of copying redrawn state into its own ref.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-detail`: adds requirement "Playback does not redraw the page".
- `battle-watch-mode`: adds requirement "Playback redraws only the lyrics".

## Impact

- Web: `src/hooks/use-youtube-player.ts`, `src/components/BattleWatch.tsx`; new hook test `src/hooks/use-youtube-player.test.tsx`.
- No database, dependency or environment-variable changes.

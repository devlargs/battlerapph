# Design

## Context

`useYoutubePlayer` (web) creates a YouTube iframe player and polls it every 250 ms, calling `setCurrentTime` and `setDuration` and notifying `subscribeToTimeUpdates` listeners. Consumers: `BattleDetailContent` (uses `containerId`, `isReady`, `seekTo`) and `BattleWatchPlayer` (copies `currentTime` into a ref for `getCurrentTime`, passes `subscribeToTimeUpdates` to the lyrics sidebar, which holds its own time state). Nothing renders `currentTime` or `duration` from the hook.

## Goals / Non-Goals

**Goals:** no hook-owner re-render per poll tick; keep seek, line highlight, auto-scroll and the single-emcee skip working.

**Non-Goals:** changing the poll interval, pausing polling while paused, memoising page subtrees.

## Decisions

- Keep the position in a ref; expose a stable `getCurrentTime()` and the existing `subscribeToTimeUpdates`. Drop `currentTime` and the `setCurrentTime` alias from the return value (no readers). Alternative: `useSyncExternalStore` selector API — more surface than the one subscriber needs.
- Keep `duration` as state but set it only when the value differs, using a functional update guard (`prev === dur ? prev : dur`), so React bails out. React's own same-value bail-out already skips most renders, but an explicit compare against a ref avoids even scheduling.
- `BattleWatchPlayer` passes `player.getCurrentTime` directly.

## Risks / Trade-offs

- [A future consumer wants a re-rendering time value] → it subscribes and holds its own state, as the sidebar does.

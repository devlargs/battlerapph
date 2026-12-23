# Proposal

## Why

A verse line in the search box is a request to read that bar in context, but choosing it opens the battle page, where the lyrics are a step away. Watch mode is where a line is read against the video, so a line result should land there, on that line.

## What Changes

- Choosing a verse line result in the search box opens the battle's watch mode (`/battles/<slug or id>/watch?t=<line time>`) instead of the battle page.
- Watch mode opened with a start time scrolls the lyrics to the line at that time and highlights it straight away, even before the video plays.
- The search box footnote says line matches open watch mode at that line.

## Capabilities

### New Capabilities

### Modified Capabilities
- `site-search`: "Verse results open at the line's time" now opens watch mode at the line instead of the battle page.
- `battle-watch-mode`: adds that a start time brings its line into view and highlights it on arrival.

## Impact

- `packages/data/src/queries/omnisearch.ts` (`versePath`) and a test in `packages/data/src/__tests__`.
- `apps/web/src/components/OmnisearchResults.tsx` (footnote copy).
- `apps/web/src/components/BattleWatch.tsx` and `watch-sidebar/LyricsSidebar.tsx` (scroll to the start line once).
- No database, API or dependency changes. The battle page's own `?t=` links are unchanged.

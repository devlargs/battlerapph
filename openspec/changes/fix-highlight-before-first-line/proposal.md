# Proposal

## Why

Watch mode highlights the first line as soon as the video opens. In Poison13 vs Keelan the first line is at 4:33, yet it is lit up at 0:01, as if it were being said during the intro.

## What Changes

- A line is highlighted only from its own time until the next line's time. Before the first line, nothing is highlighted: no line, speaker name, verse group, round or emcee under "Speaking".
- Before the first line, the lyrics fade from the top, so the first lines stay easy to read.
- The mobile app's Lyrics tab, which shares the rule, gets the same fix.

Out of scope: ending a line's highlight early during a pause between lines. Lines store a start time only, so a line lasts until the next one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-watch-mode`: the highlight starts at the first line's time, not when the video opens.

## Impact

`packages/data/src/lyrics` (active line helpers), the watch sidebar in `apps/web`, the lyrics pane in `apps/mobile`, the web changelog, and the pending `mobile-app-browse` spec. No schema or dependency changes.

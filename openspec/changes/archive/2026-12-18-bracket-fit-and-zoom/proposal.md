# Proposal

## Why

A tournament's bracket is wider than most screens, so visitors only see part of it and must scroll sideways to find the Finals and the right half. They should see the whole bracket at first, then zoom in on the part they care about.

## What Changes

- The bracket on a tournament page scales down to fit the width of the page, so the whole bracket is visible without scrolling. It never draws larger than its natural size, and it fits again when the window is resized.
- Visitors can zoom the bracket in and out with buttons (zoom in, zoom out, fit), with ctrl/cmd + mouse wheel or a trackpad pinch, and with a two-finger pinch on touch screens.
- While zoomed in, visitors pan the bracket by scrolling or by dragging it with the mouse. Links in the bracket still work.
- The current "Narrow screen" scenario (the bracket scrolls sideways at full size) is replaced: the bracket now fits the screen first and only scrolls once zoomed in.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-pages`: the Tournament page requirement now fits the bracket to the screen first, and a new requirement adds zooming and panning.

## Impact

- `apps/web/src/components/tournament/Bracket.tsx` (wraps the bracket in a zoomable viewport) and a new zoom helper in `apps/web/src/lib` with tests.
- No data, database or new dependency changes.

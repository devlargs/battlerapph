## Why

Visitors expect the mouse wheel over the bracket canvas to zoom, like a map. Today the wheel only zooms while ctrl/cmd is held, so a plain scroll pans or scrolls the page and most visitors never find wheel zoom.

## What Changes

- A plain vertical mouse wheel (or vertical two-finger trackpad scroll) over the bracket canvas zooms the bracket in and out around the pointer, and no longer scrolls the page or pans the canvas vertically.
- ctrl/cmd + wheel and trackpad pinch keep zooming.
- Sideways scrolling (horizontal trackpad scroll, shift + wheel) still pans the zoomed bracket; dragging still pans in every direction.
- Wheel zoom is tuned so one mouse wheel notch is a moderate step, while trackpad scrolls stay smooth.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-pages`: the Bracket zoom requirement changes how the wheel behaves over the canvas.

## Impact

- `apps/web/src/components/tournament/ZoomViewport.tsx` (wheel handler)
- `apps/web/src/lib/bracket-zoom.ts` and its tests (wheel-to-zoom factor)
- No data, API or dependency changes.

# Proposal

## Why

Zooming the tournament bracket resizes the whole bracket block on the page: zooming in makes it grow (up to 80vh) and spill sideways, zooming out shrinks it into a small island. The page layout jumps with every zoom step instead of the bracket moving inside a stable frame.

## What Changes

- The bracket sits in a fixed canvas: a bordered, full-width frame whose size is set by the fitted bracket and does not change while zooming.
- Zoom only scales the bracket inside the canvas. Zoomed in, the visitor pans inside the canvas (drag, scroll, touch); zoomed out, the bracket stays centred in the canvas.
- The zoom controls sit inside the canvas, in its top-right corner.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-pages`: "Bracket zoom" now requires zooming and panning inside a canvas of fixed size.

## Impact

- `apps/web/src/components/tournament/ZoomViewport.tsx`
- `apps/web/src/lib/bracket-zoom.ts` (+ test)

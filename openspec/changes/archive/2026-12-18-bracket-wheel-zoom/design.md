## Context

`ZoomViewport` handles `wheel` on the canvas and zooms only when ctrl/cmd is held (trackpad pinch arrives as ctrl + wheel), with `exp(-clamp(deltaY, ±50) * 0.01)` per event. Otherwise the browser scrolls the canvas, then the page.

## Goals / Non-Goals

**Goals:** plain wheel zooms around the pointer; sideways scroll still pans.
**Non-Goals:** telling a mouse from a trackpad (browsers give no reliable signal); changing touch or drag behaviour.

## Decisions

- **Which wheel events zoom.** ctrl/cmd + wheel always zooms. Otherwise an event zooms when it is mainly vertical (`|deltaY| > |deltaX|`) and shift is not held; mainly horizontal or shift events are left to the browser so they pan sideways. Alternative (zoom only when the canvas can't scroll) was rejected: wheel would behave differently once zoomed in.
- **Sensitivity.** A pure helper `wheelZoomFactor(deltaY, deltaMode, pinch)` in `bracket-zoom.ts` normalises line/page delta modes to pixels, clamps to ±100, and uses 0.01 per pixel for pinch (unchanged) and 0.002 for plain wheel, so a 100px mouse notch is about ×0.82/×1.22 (close to the 1.25 button step) and small trackpad deltas stay smooth.

## Risks / Trade-offs

- [Vertical panning by scroll is gone inside the canvas] → dragging pans; the canvas is capped at 80vh so the page is still scrollable outside it.
- [Page scroll is captured while the pointer is over the canvas] → this is the requested behaviour; the canvas does not fill the screen.

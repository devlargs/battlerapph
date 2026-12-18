# Design

## Context

`ZoomViewport` wraps the bracket in an `overflow-auto` box with `max-h-[80vh]` and no fixed height, plus a sizer sized to `natural * scale`. So the box's height follows the zoom, and the bracket shrinks to an island when zoomed out.

## Goals / Non-Goals

**Goals:** a canvas whose size depends only on the fit scale; zoom and pan happen inside it.

**Non-Goals:** changing zoom limits, gestures or the bracket's own layout.

## Decisions

- **Canvas height = fitted bracket height + padding, capped at 80vh**, computed from `fit` not `scale`, so it only changes when the page width changes. Alternative: fixed height (e.g. 70vh) wastes space for small brackets.
- **Keep native scrolling for panning** (scroll container inside the canvas, mouse drag already maps to scroll). Native scroll keeps one-finger touch panning and momentum on phones; a transform-based pan would need custom touch handling and would block page scroll.
- **Centre with auto margins in a flex scroller** instead of `justify-center`, so overflow on the start side stays reachable when zoomed in.
- **Controls sit in a bar at the top of the canvas frame** (outside the scroller) so they never scroll away.
- Padding is part of the fit computation (`fitScale` takes the viewport width minus padding).

## Risks / Trade-offs

- [Canvas height before measuring (SSR)] → no fixed height until measured; the bracket renders at natural size as before, then snaps to fit on the client.

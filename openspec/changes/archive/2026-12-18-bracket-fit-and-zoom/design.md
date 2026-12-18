# Design

## Context

`Bracket.tsx` renders a fixed-pixel two-sided bracket (cards `w-44`, fixed heights) inside `overflow-x-auto`. The layout itself is right and stays as it is; only how it is presented changes. No third-party additions are allowed, so zoom is built by hand.

## Goals / Non-Goals

**Goals:** fit to width on first view, zoom by buttons, wheel and pinch, pan when zoomed, no layout rework.

**Non-Goals:** remembering zoom across visits; a minimap; changing the bracket's layout on small screens (for example stacking rounds).

## Decisions

- **Scale with a CSS transform.** The bracket is measured at natural size (`offsetWidth/offsetHeight` of the inner element, via `ResizeObserver`) and drawn with `transform: scale(s)` from the top-left, inside a sizer element set to `natural × s` so the scroll area matches the visual size. Alternative: CSS `zoom` (uneven support for event coordinates) or re-laying-out with smaller cards (unreadable text and more code).
- **Fit scale = min(1, viewport width / natural width).** Height is not fitted: the page scrolls vertically anyway, and fitting height would shrink tall 32-entrant brackets needlessly.
- **Zoom range** = [min(fit, 1) × 0.5 … 2]; buttons step by ×1.25. Pure helpers (`fitScale`, `clampZoom`, `zoomStep`, `scrollForAnchor`) live in `src/lib/bracket-zoom.ts` with Vitest tests.
- **Anchored zoom.** When zoom changes, scroll is adjusted so the point under the cursor or pinch centre (or the viewport centre for buttons) stays put.
- **Fitted until touched.** A `fitted` flag keeps re-fitting on resize; any manual zoom clears it; the fit button sets it again.
- **Input.** Native `wheel` listener with `{ passive: false }` (React's is passive) handling `ctrlKey || metaKey` (trackpad pinch arrives as ctrl+wheel). Two-finger touch via native `touchmove` with `preventDefault`; one finger is left to native scrolling. Mouse drag-to-pan via pointer events only for `pointerType === 'mouse'`, starting after a 4px threshold and swallowing the following click so links are not followed after a drag.
- **SSR.** Server render has no width, so the first paint uses scale 1 inside the scroll box; the client measures in a layout effect and fits before paint on hydration as far as possible. A brief flash is acceptable.

## Risks / Trade-offs

- Very large brackets at fit scale on a phone are tiny → zoom and pinch exist for that, and the fit is the requested first view.
- Transform-scaled text can blur on some browsers → `will-change` is not used so text re-rasterises after zoom.

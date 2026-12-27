# Design

## Context

`Bracket.tsx` draws fixed-size cards and `ZoomViewport.tsx` scales the drawing to the page. At 375px a 16-entrant bracket is drawn at about 0.28.

## Goals / Non-Goals

**Goals:** names readable at every width without zooming; one clear focal point; the champion's route visible at a glance; one set of links and headings in the served HTML.

**Non-Goals:** the admin bracket; a native app screen; new colours or fonts; new dependencies.

## Decisions

- **One DOM, two layouts by CSS.** The halves and the final are stacked below `lg` and side by side from `lg`. Rendering two brackets and hiding one would double every link and heading for crawlers.
- **Both halves read left to right when stacked.** Mirroring only makes sense when the halves face each other.
- **Heights come from the layout.** The opening round's slots set the height and later rounds share it equally, so nothing needs a computed pixel height.
- **The route is computed, not guessed.** `isChampionSide(view, side)` in `lib/tournament-view.ts` compares a side with the champion. Hidden results have no champion, so nothing is coloured.
- **The canvas is off below 1024px.** `ZoomViewport` watches the same breakpoint; while off it adds no scale, listener effects or fixed height, and links are always active.
- **Accent only on the champion's route.** Round names become neutral so the colour has one meaning.
- **32 entrants on a phone** have four rounds per half. Columns keep a minimum width and the half scrolls sideways inside itself.

- **Fit considers height too**, but never below 75%, so a tall 2v2 bracket is not cut off and its links keep working.

## Risks / Trade-offs

- A stacked bracket is taller than the old thumbnail → it is ordinary page scroll and every link can be tapped at once.

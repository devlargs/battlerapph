# Proposal

## Why

The tournament bracket is hard to enjoy. Every match repeats both names in its battle link, the champion hangs under the drawing with nothing joining it to the final, all lines look the same, and on a phone the whole drawing shrinks to about a quarter of its size, so no name can be read without zooming.

## What Changes

- A match is two rows, each with the emcee's face and name. The winner's row is filled, the loser's is dimmed. The battle link becomes one short "View battle" line whose accessible name still carries the battle's name.
- The champion's route is drawn in the accent colour, rows and connector lines, from the opening round to the final.
- The champion's picture and name sit directly above the final as the bracket's focal point.
- **Conflict with the current spec, resolved here:** below 1024px the bracket is no longer a scaled-down copy inside a zoom canvas. It is laid out for the screen at full size: left half, then the final and champion, then right half, each half reading left to right. The page scrolls normally.
- From 1024px the two-sided drawing and its zoom canvas stay, with narrower cards so a 16-entrant bracket is close to full size on a laptop.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-pages`: narrow-screen layout, match appearance, battle link text, champion's route, and where the zoom canvas applies.

## Impact

- `apps/web/src/components/tournament/Bracket.tsx`, `ZoomViewport.tsx`, `apps/web/src/lib/tournament-view.ts` and its tests.
- No data, database or dependency change. The admin bracket is untouched. The native app has no tournament screen, so "mobile" here is the website on a phone.

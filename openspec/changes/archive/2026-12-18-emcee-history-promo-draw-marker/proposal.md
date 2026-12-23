## Why

In an emcee's battle history, promo battles have no result, so their rows fall back to the YouTube thumbnail while every competitive battle shows a W or L marker. A promo should read as a draw in that column so the result column stays consistent.

## What Changes

- A promo battle with no recorded winner shows a "D" (Draw) marker in a white block in the emcee's battle history, in place of the YouTube thumbnail.
- Won and lost markers are unchanged. A promo with a recorded winner still shows W or L.
- Non-promo battles with no recorded winner keep the thumbnail, or the empty placeholder when there is no video.
- Records by format are unchanged: promos still do not count.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `emcee-profiles`: the battle history shows a draw marker for promo battles without a recorded winner, and the row picture rule applies only to non-promo battles without a result.

## Impact

- `apps/web/src/components/EmceeDetail.tsx` (outcome badge and row picture).
- No data, query or schema changes: `promo` is already loaded with each emcee battle.

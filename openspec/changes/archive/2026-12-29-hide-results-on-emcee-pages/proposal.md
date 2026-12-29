# Proposal

## Why

Hide results works on battle, event, league and tournament pages, but the emcee page ignores it: the battle history still marks every battle W, L or D.

## What Changes

- With Hide results on, the emcee's battle history shows each battle's video picture instead of the win, loss or draw marker.
- "Records by format" is hidden too, because its league filter can narrow a record down to a single battle.
- One "Reveal results" button on the page shows both again, until the visitor leaves the page.
- The battle history correction form says "Result hidden" while results are hidden.
- The settings page names the pages where results are hidden, not battle pages only.

The FlipTop 1v1 career record, accolades and bio stay visible: the career record is also shown on battle pages and in the emcee list while results are hidden.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `emcee-profiles`: battle outcomes and records by format follow Hide results

## Impact

- `apps/web`: emcee page, battle history correction choices, shared "Results are hidden" notice, settings text, tests, `CHANGELOG.md`
- No new dependency, environment variable or migration

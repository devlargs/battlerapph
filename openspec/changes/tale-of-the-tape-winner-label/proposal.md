# Proposal

## Why

The emcee cards under "Tale of the tape" never say who won. The coloured bar on each card only marks its side, yet visitors read it as the result or miss the result altogether.

## What Changes

- Each emcee card on a decided battle opens with a banner in words: "Winner" with a trophy on a solid accent background, or a quiet "Lost".
- While results are hidden, the banners read "Result hidden" on every card.
- A battle with no recorded winner shows no banner.
- The spec's old section name "Head to head" becomes "Tale of the tape", the name on the page.

Out of scope: the mobile app, the event page's battle lines and the side colours.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: emcee cards state the battle's result in words.

## Impact

- `apps/web`: battle page emcee cards, a small result helper with tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.

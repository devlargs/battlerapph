# Proposal

## Why

Watch mode colours emcees by the order they are listed: first blue, second red. On the battle page blue means the winner and red the loser, so Loonie/Abra vs Shehyee/Smugglaz shows the winners, Shehyee/Smugglaz, in red and the losers in blue.

The emcees under "Speaking" sit in one row with a hidden scrollbar. In the judging round of Poison13 vs Keelan the judges after Zend Luke run off the edge, and a mouse has no way to reach them.

## What Changes

- In watch mode blue is the winning side and red every other side, wherever they are listed. A battle without a decided result, or a visitor with Hide results on, gets neutral names, as on the battle page.
- When the "Speaking" row does not fit, previous and next buttons move along it, and it follows whoever is speaking.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-watch-mode`: speaker colours follow the result; the "Speaking" row can be moved through

## Impact

- `packages/data`: which side of a transcript won
- `apps/web`: watch mode components and styles, tests, `CHANGELOG.md`
- No new dependency, environment variable or migration

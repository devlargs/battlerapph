# Proposal

## Why

The battle page says who won, but not by how much. The judges' votes can only be counted by hand in the Judges tab, which is closed by default on one-on-one battles.

## What Changes

- The winner's card on the battle page shows the judges' decision, such as "Judges 6-1", beside "Winner".
- Nothing is added when no judges' votes are recorded, and the score stays hidden while results are hidden.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-detail`: the winner's card also states the judges' vote count

## Impact

- `apps/web`: emcee card banner, the vote count already used by the search description, tests, `CHANGELOG.md`
- No new dependency, environment variable or migration

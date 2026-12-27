# Proposal

## Why

The top border of an emcee card is coloured by its position: blue on the left,
red on the right. When the emcee on the right wins, the winner's card has a red
border and the loser's a blue one, which contradicts the banner under it.

## What Changes

- The winner's card always has a blue top border and a loser's card a red one,
  whichever side they are on.
- With no recorded winner, or while results are hidden, every card has the same
  neutral border, so colour never suggests or gives away a result.

Out of scope: the colours that tell speakers apart in the lyrics and the
community vote, which follow the emcee and not the result.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: the emcee cards' top border follows the result.

## Impact

- `apps/web`: the emcee cards on the battle page, a test and the changelog.
- No migration, dependency or environment variable.

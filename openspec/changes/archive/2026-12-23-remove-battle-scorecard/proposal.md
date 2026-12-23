# Proposal

## Why

The "Your scorecard" section on the web battle page (pick a winner per round, round notes, "X takes it N–N on your card") is not saved anywhere: its state lives in React only and resets on reload, even though it says "Kept on this device". It also shows a misleading "takes it 0–0" verdict before anything is scored. We are removing it for now rather than half-supporting it.

## What Changes

- Remove the "Your scorecard" section from the web battle detail page, including the per-round winner buttons, the round notes inputs and the "on your card" verdict line.
- Remove the now-unused scorecard state and helpers from the page component.
- The mobile app has no scorecard, so it is unchanged.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `battle-detail`: the battle page states that it has no personal scorecard.

## Impact

- `apps/web/src/components/BattleDetail.tsx` only. No data, API, migration or mobile changes.

# Proposal

## Why

On the Battles page, a promo battle's row has no Judging button, so its Publish,
Feature and Delete sit further left than in the other rows. The buttons do not
line up, and it is easy to press the wrong one.

## What Changes

- A promo battle's row shows Judging disabled instead of leaving it out. Pointing
  at it says why.

This replaces the spec's "Judging SHALL be left out for promo battles", at the
admin's request. Out of scope: Publish and Unpublish, which stay left out for
Empty battles, and the rule that promo battles cannot have judging.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: Judging is disabled, not hidden, on promo battles.

## Impact

- `apps/admin`: `BattleRowActions.tsx`, its test and `CHANGELOG.md`.
- No migration, new dependency or website change.

# Proposal

## Why

An emcee's battle history lists every battle but not how each one ended, so a visitor has to open each battle to see whether the emcee won or lost. The record (W–L) is already on the profile; the history should show which battles make it up.

## What Changes

- Each row in an emcee's battle history gets a colour marker: green for a win, red for a loss, and no marker when the battle has no winner recorded yet.
- The marker is paired with a short text label ("W" / "L") so the result does not depend on colour alone.
- Applies to the website's emcee profile and the mobile app's emcee profile.
- A shared helper in `@battlerapph/data` decides the outcome from the battle's recorded winners.
- **Not included:** hiding these markers when spoiler mode is on. Spoiler mode already leaves the emcee's career record and lists unmasked (see the `spoiler-mode` change), and the markers follow that.

## Capabilities

### New Capabilities

### Modified Capabilities

- `emcee-profiles`: the battle history requirement now shows each battle's outcome for the emcee.

## Impact

- `packages/data`: an `emceeBattleOutcome` helper and a test.
- `apps/web`: `EmceeDetail.tsx`, `CHANGELOG.md`.
- `apps/mobile`: `EmceeProfile.tsx`.
- No database change: `web_emcee_battles` already returns each battle's `winners`.

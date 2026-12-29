# Proposal

## Why

On an emcee's profile, a 1v1 row in the battle history links to the opponent's profile, but a 2v2, 1v1v1 or Royal Rumble row links to no one, so visitors cannot jump from it to the other emcees.

## What Changes

- Every opponent named in a battle history row gets a link to their profile in the row's details, not only a sole opponent.
- A team battle with no recorded result still names no opponents and links to no profiles.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `emcee-profiles`: "Battle history opponents" now links every opponent's profile.

## Impact

- `apps/web/src/components/EmceeDetail.tsx`, `apps/web/CHANGELOG.md`.
- No data, Supabase or mobile app changes.

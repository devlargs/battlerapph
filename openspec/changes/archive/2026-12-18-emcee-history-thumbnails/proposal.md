# Proposal

## Why

In the emcee profile's battle history, the row picture is the first opponent's photo. Many emcees have no photo, and the opponent is already named in the row, so the picture adds little. The battle's YouTube thumbnail identifies the battle itself at a glance.

## What Changes

- Each battle history row shows the battle's YouTube thumbnail where it used to show the first opponent's picture (same place: rows with no recorded result; rows with a result keep the W/L marker).
- A battle with no YouTube video shows an empty placeholder in that spot.
- The thumbnail is no longer the link to the opponent's profile. The "<alias>'s profile" link in the row's details now shows whenever there is exactly one opponent, not only when the battle has a result.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-profiles`: the "Battle history opponents" requirement changes the row picture from the first opponent's photo to the battle's YouTube thumbnail, and where the opponent profile link shows.

## Impact

- `apps/web/src/components/EmceeDetail.tsx` (history row)
- `packages/data/src/types/emcee.ts` (`EmceeBattle` gains the YouTube fields the RPC already returns)
- `packages/data/src/queries/battles.ts` (`resolveBattleYoutubeId` accepts any battle with those fields)
- No migration: `web_emcee_battles` already returns `youtubeId` and `youtubeVideoUrls`.

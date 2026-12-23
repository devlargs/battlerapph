# Proposal

## Why

An emcee's battle history shows "vs <first other emcee>" for every battle. In a team battle (2v2, 3v3, 5v5) that picks one emcee out of a list kept in alphabetical order, so it can name a teammate or only half of the other side. Sinio's 2v2 win over Pricetagg and Kris Delano reads "vs Kris Delano", and his loss to M Zhayt and Shernan reads "vs M Zhayt".

## What Changes

- The battle history row names every emcee on the other side, e.g. "vs Pricetagg & Kris Delano". Sides come from the recorded result: when the emcee won, the other side is everyone who did not win; when the emcee lost, it is the winners.
- Royal Rumble rows list every other emcee.
- A team battle with no recorded result has no known sides, so the row shows the battle's name instead of a made-up "vs".
- The row's picture is the first opponent's; the "Profile" button shows only when there is exactly one opponent.
- The mobile app's emcee profile gets the same rule (it shares the helper).
- No database change: the emcee battles list already returns each battle's type and winners.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-profiles`: the battle history names the full opposing side for team battles.

## Impact

- `packages/data/src/queries/emcees.ts` (new shared opponents helper), `packages/data/src/types/emcee.ts` (battle `type`)
- `apps/web/src/components/EmceeDetail.tsx`
- `apps/mobile/src/components/EmceeProfile.tsx`, `apps/mobile/src/lib/emcee-battles.ts`

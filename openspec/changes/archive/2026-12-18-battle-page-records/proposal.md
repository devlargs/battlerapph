# Proposal

## Why

The battle page's emcee cards show each emcee's record across every format, so a one-on-one battle shows a record padded with 2 vs 2 results, and a 2 vs 2 battle shows two teammates' individual records against each other. A record on the battle page should match the format being watched: one-on-one battles show one-on-one records, team battles show how that pairing has done together.

## What Changes

- One-on-one battles: each emcee card shows the emcee's one-on-one record only (all battles are FlipTop, the only league).
- Team battles (2 vs 2, 3 vs 3, 5 vs 5) with a recorded result: the emcees are shown as their two sides, each side with its team record: the battles of that format where exactly those emcees were on the same side. Sides come from the recorded winners, since teams are not stored yet.
- Team battles with no recorded result: sides are unknown, so every emcee card is shown under "Emcees" with no record.
- Royal Rumble: every emcee card under "Emcees", each with the emcee's one-on-one record, labelled "1v1 record".
- The mobile battle screen reads the same data, so it shows the same records.
- Takes over the Head to head / Emcees part (task 1.2 and the Emcee cards delta) of the in-flight `battle-page-team-matchups` change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-detail`: the Emcee cards requirement: which record each card shows, and how team battles group their emcees.

## Impact

- New migration replacing `web_battle_detail`: emcee `wins`/`losses` become one-on-one only, and a new `teams` field.
- `packages/data`: `BattleDetail.teams` type and a shared `battleEmceeGroups` helper with tests.
- `apps/web/src/components/BattleDetail.tsx`, `apps/web/src/lib/battle-view.ts`; `apps/mobile/src/components/battle/BattleTab.tsx`.
- `tools/src/migration-checks/`: a check for the new records.

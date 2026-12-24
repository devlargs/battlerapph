## Why

Some leagues hold three-way battles (1v1v1: three emcees, one winner), but the console only offers 1v1, 2v2, 3v3, 5v5 and Royal Rumble. Saving three emcees as a 1v1 fails with `battle_emcee_count`, so these battles cannot be recorded at all.

## What Changes

- New battle format `ONE_VS_ONE_VS_ONE`: exactly 3 emcees and 1 winner (none when promo). Short label "1v1v1", long label "1 on 1 on 1 (3-way)". It sits right after 1v1 wherever formats are listed.
- The database accepts the new format and validates its emcee and winner counts like the others; judging needs one vote per judge.
- The admin battle form offers the format when creating, and the judging modal names it.
- The website treats it like a Royal Rumble for display: each emcee card shows their FlipTop one-on-one record labelled "1v1 record"; on an emcee profile the opponents are the other two emcees; it gets its own "1v1v1" row in Records by format and in the format filter.
- It does not count toward an emcee's main (FlipTop one-on-one) record. Tournaments stay 1v1 and 2v2 only.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-management`: participant and winner counts include 1v1v1.
- `shared-utils`: format list and labels include 1v1v1.
- `battle-judging`: vote count for 1v1v1 is 1.
- `battle-detail`: 1v1v1 cards show the "1v1 record".
- `emcee-profiles`: opponents, records by format and format filter cover 1v1v1.

## Impact

- New migration: adds the enum value and updates `battle_type_shape`; migration check in `tools/src/migration-checks/`.
- `packages/utils` (`BATTLE_TYPES`, labels), `packages/data` (opponents, battle-page groups), admin (`getBattleTypeUtils`, `JudgingModal`, type select test).
- No new dependencies or env vars.

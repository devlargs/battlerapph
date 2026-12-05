# Proposal

## Why

The admin judging form enforces rules the database does not: each judge must write a comment, vote for exactly as many emcees as the format has winners, not be one of the battlers, and appear only once. Anyone calling the API directly can skip all of them, and the database also accepts judge ids that point at nobody. The admin form's rules should be the rules.

## What Changes

- Saving judging through the API enforces the admin form's rules:
  - a non-empty comment (an empty paragraph counts as empty);
  - exactly 1 vote for 1v1 and Royal Rumble, 2 for 2v2, 3 for 3v3 and 5 for 5v5, with no emcee voted twice;
  - an emcee judge cannot be one of the battle's emcees;
  - the same judge cannot appear twice;
  - a judge id must belong to an existing emcee or judge.
- Each rule fails with its own stable `battle_judging_*` key, which the admin console shows with the sentence it already uses.
- **BREAKING** for direct API callers that relied on the looser rules. A battle whose stored judging breaks the new rules keeps it, but must be corrected before its judging can be saved again.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-judging`: votes, comments and judge eligibility are enforced by the API, not only by the console.

## Impact

- New migration replacing `save_battle_judging`, and updated checks in `tools/src/migration-checks/admin.mjs` (the existing check that saves an empty comment and no votes must change).
- `apps/admin/src/utils/handleApiError.ts`: map the new keys.

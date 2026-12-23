# Tasks

## 1. Admin form

- [x] 1.1 Add a query for one event's date in `apps/admin/src/api/events.ts` and verify with the admin typecheck
- [x] 1.2 Show `BattlePartFields` only when the event's Philippine year is 2010 or 2011, or the battle is already a part; verify with new `BattleFormDrawer.test.tsx` cases (2011 shows, 2018 / no date hides, existing part in 2018 shows)

## 2. Checks

- [x] 2.1 Run `npm run test` and `npm run typecheck` from the root and verify both pass (all pass except `@battlerapph/data`, which already fails on staging: `line-progress.test.ts` tests a `getLineProgress` that was never committed)

## Workflow follow-up

- Archive the change once implemented and verified.

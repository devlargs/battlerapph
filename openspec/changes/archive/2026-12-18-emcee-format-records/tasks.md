# Tasks

## 1. Shared helper

- [x] 1.1 Add `emceeFormatRecords` to `packages/data/src/queries/emcees.ts` returning Overall and per-format wins, losses, total and win rate, with optional league filter; verify with new tests in `packages/data/src/__tests__/emcee-format-records.test.ts` (formats order, Royal Rumble loss, promo and undecided excluded, league filter)

## 2. Profile section

- [x] 2.1 Add the "Records by format" section with its own league filter to `apps/web/src/components/EmceeDetail.tsx`; verify with `npm run typecheck`
- [x] 2.2 Add a web `CHANGELOG.md` line under `[Unreleased]`

## 3. Verify

- [x] 3.1 Run root `npm run test` and `npm run typecheck`; both pass apart from the existing `line-progress` test in `packages/data`, committed in 5dbc623 without its implementation

## Workflow follow-up

- Archive the change and commit to `staging`.

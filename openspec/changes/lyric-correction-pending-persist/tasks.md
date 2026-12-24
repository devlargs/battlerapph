# Tasks

## 1. Data

- [ ] 1.1 Add `fetchMyPendingLineCorrections(battleId, userId)` and `myPendingLineCorrectionsQueryOptions` to `@battlerapph/data`, with a test

## 2. Website

- [ ] 2.1 `useLineCorrections` loads the signed-in user's pending corrections, maps them to lines (uid, else id), merges them under local status and adds a sent line to the cache; extend the hook test
- [ ] 2.2 Pass the transcript's lines from the battle page transcript and watch mode
- [ ] 2.3 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`

## 3. Verification

- [ ] 3.1 `npm run test` and `npm run typecheck` pass from the repo root

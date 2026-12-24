## 1. Shared data

- [x] 1.1 Add `emceeBattleFormats(battles)` to `packages/data/src/queries/emcees.ts`, returning `{ type, label }` for each format present, in Records-by-format order
- [x] 1.2 Test it in `packages/data/src/__tests__/emcee-format-records.test.ts`

## 2. Web

- [x] 2.1 Add a "Format" select to the battle history controls in `EmceeDetail.tsx`, hidden when only one format exists
- [x] 2.2 Filter by league and format together; empty state resets both

## 3. Verify

- [x] 3.1 `npm run test` and `npm run typecheck` pass

## 1. Database

- [ ] 1.1 Migration adding `ONE_VS_ONE_VS_ONE` to `battle_type` after `ONE_VS_ONE`, and a second migration replacing `battle_type_shape` (3 emcees, 1 winner); verify with `npm run test`
- [ ] 1.2 Migration check `tools/src/migration-checks/three-way-battles.mjs`: saves a 1v1v1 with 3 emcees and 1 winner, rejects 2 emcees and 2 winners, rejects 2 judging votes, and confirms it leaves `emcee_records` alone and has no `teams`; passes in `npm run test`
- [ ] 1.3 Apply both migrations to the hosted Supabase project and confirm with `migration list`

## 2. Shared packages

- [ ] 2.1 `packages/utils`: add the format to `BATTLE_TYPES` and both label maps, and update `battle.test.ts`
- [ ] 2.2 `packages/data`: treat 1v1v1 like Royal Rumble in `emceeBattleOpponents` and `battleEmceeGroups`, with tests

## 3. Admin

- [ ] 3.1 `getBattleTypeColor`, `JudgingModal` labels and the `BattleTypeSelect` test include 1v1v1; admin tests pass

## 4. Wrap-up

- [ ] 4.1 CHANGELOG lines for supabase, admin and web; `npm run test` and `npm run typecheck` pass

## Workflow follow-up

- Archive the change once verified.

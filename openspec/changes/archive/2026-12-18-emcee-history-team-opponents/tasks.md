# Tasks

## 1. Shared helper

- [x] 1.1 Add `type` to `EmceeBattle` and an `emceeBattleOpponents(battle, emceeId)` helper (returns the opposing emcees, or `null` when sides are unknown) plus `formatOpponentAliases`, with tests for 1v1, won/lost 2v2, no-result 2v2 and Royal Rumble. Verify: `npm run test -w @battlerapph/data`.

## 2. Apps

- [x] 2.1 Web `EmceeDetail.tsx`: use the helper for the row title, picture and Profile button; battle name when sides are unknown. Verify: `npm run typecheck -w webapp`.
- [x] 2.2 Mobile `EmceeProfile.tsx`: same rule, drop `opponentOf`. Verify: mobile typecheck.

## 3. Finish

- [x] 3.1 Add web CHANGELOG line; run root `npm run test` and `npm run typecheck`.

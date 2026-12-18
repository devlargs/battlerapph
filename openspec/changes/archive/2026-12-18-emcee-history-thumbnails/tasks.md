# Tasks

## 1. Data

- [x] 1.1 Add `youtubeId` and `youtubeVideoUrls` to `EmceeBattle` in `packages/data/src/types/emcee.ts`, and widen `resolveBattleYoutubeId` to accept any battle with those fields (verify: `npm run typecheck`)

## 2. Battle history row

- [x] 2.1 In `apps/web/src/components/EmceeDetail.tsx`, replace the opponent picture with the battle's YouTube thumbnail (16:9, widened first column), with an empty placeholder when there is no video (verify: typecheck; row renders thumbnail)
- [x] 2.2 Show the "<alias>'s profile" link in the row details whenever there is exactly one opponent (verify: typecheck)

## 3. Verification

- [x] 3.1 `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change and commit to `staging`

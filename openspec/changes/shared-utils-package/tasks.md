# Tasks

## 1. Package scaffolding

- [x] 1.1 Create `packages/utils` with a `private` `type: module` `package.json` named `@battlerapph/utils`, `main`/`types`/`exports["."]` pointing at `./src/index.ts`, no dependencies, and a `tsconfig.json` with `lib: ["ES2022"]` (no DOM), `strict`, `verbatimModuleSyntax` and `noUnused*`; verified: `packages/utils/package.json` and `tsconfig.json` match, and the apps resolve `@battlerapph/utils` (`npm run typecheck` passes 6/6)
- [x] 1.2 Add `packages/*` to the root `workspaces` and add Vitest and `typecheck`/`test` scripts to the package; verified: root `package.json` lists `packages/*`, and `npm run test -w @battlerapph/utils` runs 9 files / 132 tests, passing

## 2. Shared helpers with unit tests

- [x] 2.1 Add the `youtube` module and its tests for every YouTube requirement; verified by `src/__tests__/youtube.test.ts` in the 132-test run
- [x] 2.2 Add the `time` module (`formatTimestamp`, `currentMonthYear`, `formatMonthYearLabel`, `formatShortDate`) and tests for the spec examples; verified by `src/__tests__/time.test.ts`
- [x] 2.3 Add the `battle` module and tests for the format labels and fallbacks; verified by `src/__tests__/battle.test.ts`
- [x] 2.4 Add the `numbers` module and tests for view-count formatting; verified by `src/__tests__/numbers.test.ts`
- [x] 2.5 Add the `text` module and tests for truncation, HTML stripping, highlight segments and display-name helpers; verified by `src/__tests__/text.test.ts`
- [x] 2.6 Add the `random` module and tests for shuffle and random page; verified by `src/__tests__/random.test.ts`
- [x] 2.7 Add the `query` module and tests for search patterns and page ranges; verified by `src/__tests__/query.test.ts`
- [x] 2.8 Export every helper from `src/index.ts` and add the platform-neutral guard; verified: `src/index.ts` re-exports all modules, `src/__tests__/platform-neutral.test.ts` passes, and `npm run typecheck -w @battlerapph/utils` passes

## 3. Website uses the shared package

- [x] 3.1 Replace the website's copies with imports from `@battlerapph/utils` and delete the local copies; verified: `apps/web/src/lib/shuffle.ts`, `lib/highlight.ts`, `lib/seo/text.ts`, `services/supabase/battles.ts` and `lib/battle-lyrics/lyrics.ts` are gone, `battle-seo.ts` and `Battles.tsx` import from the package, and `npm run typecheck -w webapp` and `npm run test -w webapp` pass
- [x] 3.2 Add the package dependency to `apps/web/package.json` and verify the web build and SSR; verified: `npm run build -w webapp` exits 0, and `npm run start -w webapp` serves `/` and `/battles` with HTTP 200 and no errors in the log

## 4. Admin console uses the shared package

- [x] 4.1 Replace the admin copies with imports from `@battlerapph/utils` and delete the local copies; verified: `apps/admin/src/utils/formatTimestamp.ts`, `formatSettingName.ts`, `getUserInitials.ts` and `constants/youtube.ts` are gone, `SetFeaturedBattleModal.tsx` and `FeaturedBattlesSection.tsx` use the shared month helpers, `client.ts` re-exports the shared query helpers, and `npm run typecheck -w battlerapph-admin` passes
- [ ] 4.2 Run the admin and check the battles table and the featured-battle dialog render. Build and tests pass (`npm run build -w battlerapph-admin`, 130 admin tests), but the screens sit behind an admin login this environment does not have, so this check is still for the user to run with `npm run admin`

## 5. Changelog and root verification

- [x] 5.1 Add a plain-language `## [Unreleased]` line to the changelogs of the touched apps; verified: `1bb241b` added the line to both changelogs and it was released as "misc: general clean-up behind the scenes, so … show dates, times and video details the same way" in admin `0.1.2` and web `0.7.0` (`git tag --contains 1bb241b` lists `admin-v0.1.2` and `web-v0.7.0`), so no new line is needed
- [x] 5.2 Run the root checks and confirm no stale copies remain; verified: `npm run typecheck` 6/6, `npm run test` 7/7 (including the admin build), `npm run lint` 2/2 and `npm run build -w webapp` exits 0

## Workflow follow-up

- Apply the Railway settings to the **staging** `web-staging` and `admin-staging` services before pushing `staging`: root directory `/`, build `npm run build -w webapp` / `npm run build -w battlerapph-admin`, start `npm run start -w webapp` (web only), watch paths `/packages/utils/**` added, and `RAILPACK_SPA_OUTPUT_DIR=apps/admin/dist` on admin. These are Railway service settings, and the repo does not verify them.
- Apply the same Railway settings to the **production** `web` and `admin` services just before merging `staging` into `main`.
- Archive the change once tasks 4.2 and 5.1 are settled.

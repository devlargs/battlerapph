# Tasks

## 1. Admin

- [x] 1.1 Remove blurhash encoding from `apps/admin/src/lib/images.ts` (`blurHashOf`, `blurHashFromUrl`, `imageBlurHash` on the upload result, `image_blur_hash` in `resolveImageColumns`)
- [x] 1.2 Remove the blurhash step from `storeYoutubeThumbnail` and `saveBattle` in `apps/admin/src/api/battles.ts`
- [x] 1.3 Update `ImageSource.test.tsx` fixtures
- [x] 1.4 Remove the `blurhash` dependency from `apps/admin/package.json` and refresh the root lockfile
- [x] 1.5 Update `apps/admin/CLAUDE.md` and add a line to `apps/admin/CHANGELOG.md`

## 2. Shared data package

- [x] 2.1 Drop `image_blur_hash` / `imageBlurHash` from `packages/data/src/queries/profiles.ts`, its test and `src/types/emcee.ts`

## 3. Supabase and tools

- [x] 3.1 Remove `imageBlurHash` from the `youtube` edge function's `thumbnail` response
- [x] 3.2 Update `supabase/CLAUDE.md` and add a line to `supabase/CHANGELOG.md`
- [x] 3.3 Stop copying `imageBlurHash` in `tools/src/import-from-mongo.mjs`
- [x] 3.4 Redeploy the `youtube` edge function

## 4. Verify

- [x] 4.1 Confirm no `blurhash` references remain outside migrations and `src/types/database.ts`
- [x] 4.2 Run `npm run typecheck` and `npm run test` from the root (all pass except `@battlerapph/data`, whose `line-progress.test.ts` already fails on staging)

## Workflow follow-up

- Archive the change once it is verified.
- Commit to `staging` locally (the user pushes).

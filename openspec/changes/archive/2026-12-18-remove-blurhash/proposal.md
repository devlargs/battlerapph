# Proposal

## Why

The admin computes a blurhash for every uploaded picture and every battle thumbnail, but nothing shows one: the website and the mobile app never read `imageBlurHash`. That work costs an extra image download and decode on every battle save that changes the first video, plus a dependency, for no visible result.

## What Changes

- The admin stops computing blurhashes when it uploads a picture or stores a battle thumbnail, and stops sending `image_blur_hash` on saves.
- The `blurhash` npm package is removed from `apps/admin`.
- The `youtube` edge function's `thumbnail` action stops returning `imageBlurHash`.
- `@battlerapph/data` stops selecting `image_blur_hash` for profiles and drops `imageBlurHash` from its profile and emcee types.
- The Mongo import tool stops copying `imageBlurHash`.
- Docs (`apps/admin/CLAUDE.md`, `supabase/CLAUDE.md`) stop describing blurhashes.
- Not in scope: the `image_blur_hash` columns, the SQL functions that read or write them (`save_battle`, the emcee JSON functions, the public profile function) and the stored values. Those stay for now. Dropping them is a separate, irreversible decision.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No spec describes blurhashes, so no requirement changes (`skip_specs: true`).

## Impact

- `apps/admin`: `src/lib/images.ts`, `src/api/battles.ts`, `src/components/ImageSource/ImageSource.test.tsx`, `src/types/database.ts` (kept in step with the still-present columns), `package.json`, `CLAUDE.md`, `CHANGELOG.md`.
- `packages/data`: `src/queries/profiles.ts`, its test, `src/types/emcee.ts`.
- `supabase`: `functions/youtube/index.ts`, `CLAUDE.md`, `CHANGELOG.md`; the edge function needs redeploying.
- `tools/src/import-from-mongo.mjs`.
- Root `package-lock.json` (one dependency fewer).

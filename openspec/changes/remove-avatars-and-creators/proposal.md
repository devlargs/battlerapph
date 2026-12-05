# Proposal

## Why

The `avatars` storage bucket and the `creators` table were carried over from the old system but nothing uses them: neither app reads or writes them. Keeping them adds schema, policies and checks to maintain for no benefit.

## What Changes

- **BREAKING** Remove the `avatars` bucket and its three upload/update/delete policies. Users cannot upload pictures to it any more (nothing does today).
- **BREAKING** Remove the `creators` table and its row-level security policies and triggers, and stop the Mongo import from copying creators.
- Remove `cre_` from the documented id prefixes and `creator/` from the documented image folders.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `image-storage`: the user avatar bucket is removed. `creators` was never in a spec, because no user could reach it.

## Impact

- New migration dropping the avatars policies and bucket and the `creators` table.
- `tools/src/verify-migrations.mjs`: replace the avatar upload checks with a check that the bucket and table are gone.
- `tools/src/import-from-mongo.mjs`: drop the creators step.
- `apps/admin/src/lib/images.ts`: drop the unused `creator` folder name.
- `supabase/CLAUDE.md` and the storage comment in the migrations: docs only.
- Any rows in `creators` and files in `avatars` on the hosted project are deleted.

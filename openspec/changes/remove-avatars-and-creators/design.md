# Design

## Context

The `avatars` bucket and its owner-folder policies are created in `20261202000100_battle_functions_and_storage.sql`; `creators` is created in `20261202000000_core_schema.sql`, with audit stamping and the standard content RLS. `tools/src/import-from-mongo.mjs` upserts creators from Mongo, and `tools/src/verify-migrations.mjs` checks avatar uploads.

## Goals / Non-Goals

**Goals:**
- No avatars bucket, no creators table, no code or docs that refer to them.

**Non-Goals:**
- Changing how profile pictures work: `profiles.image` stays a URL.

## Decisions

- **Drop in one forward migration**: drop the three `avatars:` policies, delete the bucket row, then `drop table public.creators`. Nothing references `creators` by foreign key, so no cascade is needed.
- **Empty the bucket outside SQL.** Hosted Supabase can refuse to delete a bucket that still has objects, and can block direct deletes from `storage.objects`. The bucket is emptied with the dashboard or the storage API first; the migration deletes the bucket only if it is empty, so it cannot fail on a non-empty bucket. The PGlite replay has no objects, so it always deletes.
- **Back up first.** Export `creators` rows and list `avatars` objects before pushing, in case either turns out to be wanted.

## Risks / Trade-offs

- [Hosted data is lost] → The export taken before the push is the rollback.
- [The bucket is not empty when the migration runs] → It is left in place, without its policies, and can be emptied and removed by hand.

## Migration Plan

1. On the hosted project: export `creators`, list and then empty the `avatars` bucket.
2. Push the migration (`npx supabase db push`).
3. Rollback: a follow-up migration recreating the table and bucket from the earlier definitions, then restoring the export.

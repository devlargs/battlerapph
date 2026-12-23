# Design

## Context

Blurhashes are made in two places, both in the admin. `src/lib/images.ts` encodes one from the decoded bitmap when a picture is uploaded. `saveBattle` (via `storeYoutubeThumbnail`) downloads the stored thumbnail again only to encode one, because the `youtube` edge function always returns `imageBlurHash: null`. Readers are `@battlerapph/data` (the profile query and the emcee type), but no web or mobile component uses the value. The database keeps `image_blur_hash` on several tables, and `save_battle` merges it from `p_battle`.

## Goals / Non-Goals

**Goals:**
- No blurhash code or dependency left in app, package, edge function or tool code.
- Battle saves that change the first video skip the extra thumbnail download.

**Non-Goals:**
- No migration. Columns, SQL functions and stored values stay as they are.

## Decisions

- **Stop writing the column instead of writing `null`.** Saves leave `image_blur_hash` untouched, so a row whose image changes keeps its old, now stale value. Nothing reads it, and the columns are expected to be dropped later. Writing `null` everywhere would keep blurhash-specific code alive just to tidy a column that is on its way out.
- **Keep `src/types/database.ts` in step with the real columns.** It mirrors the tables by hand, so the column types stay while the columns exist.
- **The edge function drops the field instead of returning `null`.** The admin no longer reads it. Old admin builds still work because they fall back when the field is missing.

## Risks / Trade-offs

- [Stale `image_blur_hash` values on edited rows] → Harmless while nothing reads them. Recorded as a reason to drop the columns in a follow-up.
- [The edge function and the admin deploy separately] → Either order works: the new admin ignores the field, and an old admin with the new function computes the hash in the browser as before.

## Migration Plan

Ship the admin and package changes, then redeploy the `youtube` edge function with the Supabase CLI. No database step. To roll back, revert the commit and redeploy the function.

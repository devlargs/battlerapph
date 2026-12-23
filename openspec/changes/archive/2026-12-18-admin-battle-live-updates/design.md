# Design

## Context

See proposal.md. The admin console talks to Supabase directly; battles are written through `save_battle`, `save_battle_verses`, `save_battle_judging`, plain updates (flags) and deletes, and every one of them touches the `battles` row (stamping `updated_by` from `auth.uid()`). Lyric columns are not readable from `battles` by clients (`20261206000900_bounded_lyric_reads.sql`). Admin list caching now goes through `applySavedRecord` (`src/api/listCache.ts`).

## Goals / Non-Goals

**Goals:** live battle changes and presence for admins on the Battles and Verses pages, with no lyric data on the wire.

**Non-Goals:** locking (presence only informs); merging concurrent verse edits (the revision check already refuses stale saves); other admin pages; the public website.

## Decisions

- **Broadcast from the database, not Postgres Changes.** An `after insert or update or delete` row trigger on `battles` calls `realtime.send(payload, 'battle_changed', 'admin:battles', true)`. Postgres Changes would stream whole rows (including lyrics) and is gated only by table RLS, which allows anyone to read battles. Broadcast lets the payload be just `{ id, op, versesChanged, byId, byName }` on a private topic. The trigger skips when `auth.uid()` is null (service role: the YouTube stats refresh, imports). It does not try to detect no-op updates: `save_battle` rewrites the row even when only participants changed, so a column diff would miss real edits. `byName` is the actor's `profiles.username`. The function is `security definer` with an empty `search_path`, and any error from `realtime.send` is caught so a broadcast can never fail a save.
- **Private channel authorised by `realtime.messages` RLS.** Policies: `select` (receive broadcast and presence) and `insert` (send presence) for `authenticated` when `realtime.topic() = 'admin:battles'` and `public.is_admin()`.
- **One channel, mounted per page.** `useBattleLiveUpdates()` in `src/api/battleLive.ts` joins `admin:battles` with `{ private: true }` when the Battles or Verses page mounts and leaves on unmount. It calls `supabase.realtime.setAuth()` first so the channel uses the admin's session. On `battle_changed` from another admin: `update`, call the existing single-battle refresh (`fetchBattle` then `applySavedRecord`) and invalidate that battle's verses and detail queries without refetching active ones; `insert`/`delete`, invalidate battle lists. Events are kept in a small zustand store (`lastChangeById`) so the drawer and editor can show notices.
- **Presence keyed by admin.** Each client tracks `{ userId, username, battleId | null }`. The drawer and the verse editor set the battle id while open. A selector gives, per battle id, the other admins who have it open.
- **Verse editor.** It does not reload its data underneath the admin (the editor hydrates once). When a `battle_changed` with `versesChanged` arrives for its battle from someone else, it shows a persistent notice with a Reload button that re-opens the page, and the unsaved local copy is cleared only by the existing revision rule.
- **Own changes are ignored** by comparing `byId` to the signed-in user, since the saving client already updated its cache.

## Risks / Trade-offs

- [Realtime not reachable (network, quota)] → The console works as before; only live updates are missing. Subscription errors are not shown to the admin.
- [Many admin saves in a burst] → Each is one small message and at most one single-battle read per open list.
- [PGlite has no Realtime] → `verify-migrations.mjs` stubs `realtime.messages`, `realtime.topic()` and `realtime.send()` (insert into `messages`), so the trigger and policies are checked there. Live delivery itself is checked against the hosted project.

## Migration Plan

Apply the migration with `supabase db push`; the admin build works with or without it (no messages arrive without it). Rollback: drop the trigger and policies in a new migration.

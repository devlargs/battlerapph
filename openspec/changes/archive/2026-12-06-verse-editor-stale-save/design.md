# Design

## Context

`save_battle_verses` replaces lines, groups, tags and references wholesale. The editor's cache (`battle-verses-editor-cache.ts`) is a module-level map that the page reads before server data and writes on first hydrate, even with no edits. `battles.updated_at` is bumped by every battle update, including the YouTube stats refresh.

## Goals / Non-Goals

**Goals:** server-side guard against stale saves; editor never restores a snapshot older than the server.

**Non-Goals:** merging concurrent edits; guarding the plain-transcript `verse` column (feedback "Approve and Apply" writes only that, which the line editor does not edit).

## Decisions

- **Dedicated `verses_revision integer` instead of `updated_at`.** `updated_at` moves on YouTube stats refreshes and metadata edits, which would reject saves for no reason. An integer is also exact to compare through JSON (no timestamp precision issues). Granted for select to anon/authenticated (battles uses column grants).
- **RPC:** drop the 5-arg `save_battle_verses` and create it with a trailing `p_expected_revision integer default null`, returning the new revision (`integer`). It locks the row with `select … for update` (which also keeps non-admins at `battle_not_found` through RLS), compares, raises `battle_verses_stale` on mismatch, then updates and bumps. `null` skips the check so the admin build that is currently deployed keeps saving until Railway rebuilds it.
- **Hydrate decision as a pure function** `pickEditorSource(cached, serverRevision)` in the cache module: the cache is used only when it exists and its `revision` equals the server's; a mismatched entry is cleared. Unit-tested.
- **Write the cache only after a real edit:** the page keeps the hydrated arrays as a baseline and skips writing while the state is still those exact arrays. UI patches (scroll, selection) already no-op without an entry.
- **Fresh data before deciding:** hydrate only once the query has fetched after mount (`isFetchedAfterMount`), so a stale TanStack cache entry cannot pair with a matching snapshot.
- **Revision after save:** the editor keeps its base revision in state and replaces it with the RPC's return value, so a second save from the same session passes.

## Risks / Trade-offs

- [An admin with unsaved edits loses them when someone else saves] → intended: the alternative is silently overwriting the other save. The error tells them to reload.
- [Old admin build bypasses the check] → only until the next deploy; the column still increments.

## Migration Plan

Apply the migration with `supabase db push` (adds a column with default 0, swaps the function). Rollback: a later migration restoring the 5-arg boolean function.

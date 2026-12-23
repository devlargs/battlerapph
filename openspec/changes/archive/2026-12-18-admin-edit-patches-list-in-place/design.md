# Design

## Context

Each `src/api/<entity>.ts` save hook runs `invalidateQueries({ queryKey: xKeys.all })` on success, which refetches every active query of the entity (the list with `count: 'exact'` plus its side lookups: `emcee_records`, `admin_battle_texts`, feedback slugs). The edit drawers also call `setPage(1)`, changing the list key, so a second fetch can follow. Updates already go through `.update(...).select('id')`; battles through the `save_battle` RPC.

## Goals / Non-Goals

**Goals:**
- An edit costs one write that returns the saved row (battles: the RPC plus one single-row read), and no list refetch unless the list's membership or order may change.

**Non-Goals:**
- Optimistic updates (patching before the database answers).
- Verse editor, judging and featured battles screens, site settings: they are not list pages and keep invalidating.
- Keeping other entities' lists in step (an emcee rename still does not refresh a cached battles list), as today.

## Decisions

- **Return the saved row from the update.** Each update selects the same columns and embeds as its list query (`EVENT_SELECT`, `LEAGUE_SELECT` after `set_league_founders`, `LOCATION_SELECT`, `*` elsewhere) and maps it with the existing `toX` mapper. Battles call `fetchBattle(id)` after `save_battle`, which includes participants, event and transcript. The returned record is merged over the cached item (`{ ...old, ...saved }`), so list-only fields (emcee wins/losses, feedback slug) are kept. Alternative considered: patching from the form values; rejected because triggers and normalisation (slug, region, trimmed text, image URL, `updated_by`) change what is stored.
- **One helper, `applySavedRecord`, in `src/api/listCache.ts`.** For every cached `[entity, 'list', params]` query: if the item is not in it, mark it invalidated without refetching (`refetchType: 'none'`); if it is and none of the fields returned by the entity's `listDependsOn(params)` changed, replace the item with `setQueryData` and then mark the query invalidated without refetching, so a later remount or key change fetches fresh data; otherwise invalidate it normally (refetches if on screen). Non-list queries of the entity (detail, options, byIds) are invalidated normally; they are rarely active.
- **`listDependsOn(params)` per entity.** Returns the item fields the list's rows and order depend on: the searched field(s) when `params.search` is set; the sort field (`params.sortBy`, else the searched field when searching; the default `createdAt` never changes); and each field a set filter tests (for example `isComplete`, `status`, `archived`, `league` for an event's `leagueId`). Comparison is by `JSON.stringify` so embedded refs compare by value.
- **Creates and deletes keep `invalidateQueries(xKeys.all)`.** They change the row count and page contents.
- **Drop `setPage(1)` after edits only.** Creating still goes to page 1.

## Risks / Trade-offs

- [A `listDependsOn` that misses a field leaves a row in a list it no longer belongs to until the next fetch] → Each entity's function sits next to its fetch function, which uses the same params; a unit test covers the helper's three branches.
- [Battle edits need a second read] → Single row, far cheaper than the list query; still replaces a full list refetch.

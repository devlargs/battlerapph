# Design

## Context

`/emcees` calls the `web_search_emcees(p_query, p_sort, p_limit, p_offset)` RPC through `queryEmcees` in `packages/data`. The RPC scores matches, then orders by `score desc`, the alias sort, and id. Views live on `battles.youtube_views`; emcees link to battles through `battle_emcees` (primary key `battle_id, emcee_id`). Each part of a battle uploaded in parts is its own battle row, so summing `youtube_views` over an emcee's `battle_emcees` rows gives the same total as the profile's "Total views".

## Goals / Non-Goals

Goals: a `views_desc` sort computed in the database so paging stays server-side. Non-goals: showing view counts on directory cards; changing the default sort.

## Decisions

- **Compute on the fly** with a grouped subquery over `battle_emcees` join `battles` (indexed by `battle_emcees_emcee_idx`). The tables are small (hundreds of emcees, low thousands of battles); a stored/denormalised total would need triggers and backfills for little gain.
- **Ordering**: `score desc`, then `total_views desc` when `p_sort = 'views_desc'`, then the existing alias ordering (alias A → Z for `views_desc`), then id. Keeps relevance first when searching, matching the other sorts.
- **New migration** `create or replace function public.web_search_emcees` with the same signature, grants and `security invoker`; old migration untouched (forward-only).
- **URL value** `views_desc`, label "Most viewed" (matches the battle sort wording on the profile).

## Risks / Trade-offs

- Every directory page sums views across all matches → negligible at current size; revisit with a materialised total if the roster grows by orders of magnitude.
- Battles not readable under RLS would be excluded from the total for that caller; battles are public, so anon and the profile agree.

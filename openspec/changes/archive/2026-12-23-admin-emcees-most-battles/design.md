# Design

## Context

`fetchEmcees` in `apps/admin/src/api/emcees.ts` reads `emcees` through PostgREST with `.order()` and `.range()`, then fetches win–loss records for the page with the `emcee_records` RPC. Battles link to emcees through `battle_emcees`; a battle uploaded in parts is several `battles` rows, the later ones pointing at the first with `part_of`.

## Goals / Non-Goals

Goals: order by number of battles across every page, in the database. Non-goals: changing the web directory or the profile; storing a denormalised count.

## Decisions

- **Computed column**: `public.emcee_battle_count(e public.emcees) returns integer`, `stable`, `security invoker`, counting `distinct coalesce(b.part_of, b.id)` over the emcee's `battle_emcees` rows. PostgREST treats a function that takes the table's row type as a computed column, so the admin can `select('*, battle_count:emcee_battle_count')` and `.order('emcee_battle_count')` with the existing paging. An RPC returning the whole page would duplicate the search, filter and count logic.
- **Sort key** `battleCount` maps to `emcee_battle_count`. The "Most battles" toggle sets `sortBy = 'battleCount'`, `sortOrder = 'desc'`; turning it off clears the sort. A second `.order('alias')` gives stable ties.
- **Toggle UI**: a Mantine `Chip` beside the existing SegmentedControl, the same `xs` size, so it reads as part of the filter row.

## Risks / Trade-offs

- The count runs per row on each request → fine at hundreds of emcees and the `battle_emcees_emcee_idx` index.

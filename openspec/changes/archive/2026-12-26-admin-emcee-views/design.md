# Design

## Context

`fetchEmcees` reads `emcees` through PostgREST and pages in the database. The number of battles is already the computed column `emcee_battle_count`. The website totals an emcee's views in `web_search_emcees`: each battle group (main battle and its parts) once, with every part's views.

## Goals / Non-Goals

**Goals:**
- Order by views across every page, with the website's total.

**Non-Goals:**
- Storing the total, or changing the website's functions.

## Decisions

- **Computed column** `public.emcee_total_views(public.emcees) returns bigint`, `stable`, `security invoker`, like `emcee_battle_count`. The existing search, filters and paging keep working. Reusing `web_search_emcees` was rejected: it lacks the admin's filters and ranks search matches first.
- **Main battles and parts are found through separate indexed lookups joined by `union`**, instead of an `or` join, so ordering all emcees stays cheap. `union` also counts each video once.
- **Sort key** `totalViews`. "Most viewed" is `totalViews` + `desc`, the way "Most battles" is stored, so both toggles and the column headers can never disagree.
- **Cell** reuses the `YoutubeViews` component.

## Risks / Trade-offs

- [The total is computed for every emcee when sorting] → measured at 55 ms for all 457 emcees on the remote database.
- [The admin asks for a column that does not exist yet] → apply the migration before the admin is deployed.

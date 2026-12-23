# Design

## Context

`Home.tsx` reads the emcee total from site stats, picks a random page number, and loads that page of `web_search_emcees` sorted by alias, then shuffles it. A page is 24 consecutive alphabetical names, so the sample is never spread across the roster.

## Goals / Non-Goals

**Goals:**
- A uniform random sample across all emcees in one request.

**Non-Goals:**
- Weighting by popularity, pictures or activity.
- Changing the "Emcees" roster preview with pictures.

## Decisions

- **New SQL function `web_random_emcees(p_limit integer default 24)`** returning a JSON array of alias strings, `order by random() limit clamp(p_limit, 1, 100)`, `stable`, `security invoker`, granted to anon/authenticated/service_role like the other `web_*` functions. Alternatives: a `random` sort on `web_search_emcees` (mixes a non-deterministic sort into paged search and returns full hits the ticker does not need); fetching every alias and sampling on the client (grows with the roster). The roster is a few thousand rows at most, so `order by random()` is cheap.
- **Data layer:** `queryRandomEmceeNames(limit)` and `randomEmceeNamesQueryOptions(limit)` in `@battlerapph/data`. The query option sets `staleTime: 0` and `refetchOnMount: 'always'` so each visit draws a new sample.
- **Client-only fetch:** keep `enabled: isMounted` so SSR and hydration do not disagree on random names.

## Risks / Trade-offs

- [Two visitors see unrelated names] → Intended.
- [Migration not yet applied when web deploys] → The ticker hides on error, so the page still works; the migration is applied before the commit.

# Design

## Context

`web_search_emcees` already sums battle views per emcee, but only when sorting by `views_desc`, and only to order rows; hits come from `web_emcee_hit`, which has no views.

## Goals / Non-Goals

**Goals:**
- Every directory hit carries `totalViews`, computed the same way as the sort and the profile.
- Cards breathe: separate bordered cards with gutters instead of a hairline-joined grid.

**Non-Goals:**
- Changing `web_emcee_hit` (also used by site search) or the profile.

## Decisions

- Compute views for the page's rows only (at most 100) in a `page_views` CTE and merge them into each hit with `web_emcee_hit(id) || jsonb_build_object('totalViews', …)`. The existing `views` CTE stays sort-only, so the alphabetical sorts don't sum views for every match.
- Show the count compactly with `formatViewCount` from `@battlerapph/utils` ("25.8M views") beside an eye icon, with the exact number in the `title`. A card is too narrow for the full figure.
- Grid: `gap-(--space-md)` between cards (smaller on mobile), each `.tile` keeps its own border; card body padding goes from `p-3` to `--space-md`.

## Risks / Trade-offs

- One extra aggregate over ≤ 100 emcees per directory request; negligible.

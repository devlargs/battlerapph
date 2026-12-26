# Design

## Context

`EMCEES_SEARCH_DEFAULTS.sort` decides both what an address without `sort` means and which value is stripped from addresses. A letter page resets every other setting to these defaults, so today it is alphabetical only because the default is.

## Goals / Non-Goals

**Goals:**
- One address per order, with no redirect loops.

**Non-Goals:**
- The mobile app's default sort, the admin console, and the default of the shared query.

## Decisions

- **Change `EMCEES_SEARCH_DEFAULTS.sort` to `views_desc`** and have the SEO helpers compare against it, instead of repeating the value.
- **Letter pages keep the default `sort` in their search state, and the order is resolved when querying** (`emceesOrder`: a letter means `alias_asc`). Setting `sort: 'alias_asc'` in the state would put `&sort=alias_asc` in every letter address. The route loader and the page both use the helper, so the prefetched data is found.
- **`noindex` "A → Z"**: the letter pages already cover alphabetical browsing, and a second indexed order would repeat `/emcees`.
- **Keep the title of `/emcees`**: it targets the general search; the description says the list is most viewed first.

## Risks / Trade-offs

- [Search engines hold `/emcees?sort=views_desc`] → it redirects to `/emcees`, which shows the same list.
- [View counts change, so an emcee can move between pages] → same as `/battles`; letter pages give a stable path to every profile.

# Design

## Context

`cachedWithQuery` in `route-rules.ts` sets `allowQuery: true`. With a list instead, Nitro's cache keys on the listed names and also removes every other name from the request the page renders with. Slug redirects (`/battles/<id>` to `/battles/<slug>`) are cached by the same rules and copy the query of the request they were rendered with, so with a list alone they would drop `fbclid` and `utm_*` before the browser's analytics could read them.

## Goals / Non-Goals

**Goals:** visits that differ only in names no page reads share one cached copy; campaign names stay in the visitor's address.

**Non-Goals:** the cache's size or lifetime, limiting made-up values of names a page does read (`?q=`, `?page=`), and the home page, which already ignores the query.

## Decisions

- **Derive the lists from the `*_SEARCH_DEFAULTS` objects** in `list-search-params.ts`, plus `t` for battle pages, rather than typing the names again. A new filter is then included automatically; the test guards the link.
- **Restore ignored names on redirects in the existing canonical-address middleware**, which runs outside the cache. Only names outside the page's list are restored, so a removed default such as `page=1` does not come back. Leaving redirects out of the cache was rejected: old links would render each time.

## Risks / Trade-offs

- The server renders without a name the browser's address has → the page could differ on hydration. Checked in a browser with `?fbclid=…`.
- A detail page that starts reading a new name must add it to its list → documented in `apps/web/CLAUDE.md`.

# Proposal

## Why

Issue #39: two thirds of the battles are on no list page a search engine can read. Only pages 1 to 20 of `/battles` are server-rendered and indexable, the list links only to the previous and next page, and the newest battles sit near the end of the default order.

## What Changes

- Every page of the unfiltered battles, emcees and events lists that has results is server-rendered and indexable. Measured on 2026-12-25: a page costs the database about 0.35 s at any offset, because the ranking reads every battle either way.
- Pagination shows numbered links (first, last and a window around the current page) and an "All pages" control holding a link to every page.
- New year pages, `/battles?year=2019`, list every battle of a year under its events. The battles list links to each year, and the sitemap lists them.
- `/battles?sort=recent` gets its own canonical address, title and sitemap entry, and the sort choice becomes links.
- Breadcrumbs in structured data on `/battles`, `/emcees`, `/events` and `/locations`.
- The battles description gives the real count, and the page number from page 2.

Already fixed and out of scope: league links on cards (#37) and image markup (#34). Also out of scope: moving hotlinked pictures, and year pages in the mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: which list pages are indexed, the canonical address of the latest battles, list breadcrumbs and descriptions, and the sitemap's pages file.
- `battle-browsing`: numbered pagination, the `year` parameter, year pages, and sort choices as links.

## Impact

- `supabase`: one migration adding `web_battle_years` and `web_year_battles`, with checks.
- `packages/data`: types, queries and query options for both.
- `apps/web`: list routes, SEO helpers, sitemap, `Pagination` (also used by the emcees, events and own-feedback lists), `Battles` and a new year page component.
- No new dependency or environment variable. The migration goes out before the website build that calls it.

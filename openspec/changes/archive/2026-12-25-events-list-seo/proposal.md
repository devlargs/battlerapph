# Proposal

## Why

Issue #44: the events list uses insider wording ("Cards"), its league and sorted views are indexable while naming `/events` as their canonical address, every page has the same description, and there is no way in by year.

## What Changes

- Title "Battle Rap Events | Every FlipTop Line-up, Results & Lyrics", and a description with the real number of events, their year range and, from page 2, the page number.
- Views with a league or a sort other than newest first are `noindex, follow` and name their own address.
- New year pages, `/events?year=2019`, linked from the top of the list, server-rendered, indexable and in the sitemap.
- The structured-data list names each event.

Already done and out of scope: machine-readable dates (#43), breadcrumbs and numbered pagination (#39), poster alternative text and dimensions (#34), and league pages, which already took over the league links (#37). Series pages (`/events/series/ahon`) are a possible later step.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: the `year` parameter and the year links.
- `seo-and-sitemap`: which event lists are indexed, their addresses, titles, descriptions and structured data, and the sitemap's pages file.

## Impact

- `supabase`: one migration. `web_search_events` takes an optional year; a new `web_event_years` lists the years. With checks.
- `packages/data`: a type, query and query options. The mobile app shares the search but does not change.
- `apps/web`: events route, search parameters, SEO helpers, sitemap, `Events` and a new year links component.
- No new dependency or environment variable. The migration goes out before the website build that calls it.

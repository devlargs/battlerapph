# Proposal

## Why

Issue #46: `/locations` answers none of the searches a venue list should ("battle rap events in Cebu"). Regions are buttons that filter in the browser, the structured data has no list of venues, the description is generic, cards say nothing about the events held, and each card loads the original upload (60 pictures, 4.9 MB).

## What Changes

- Venues are grouped under a heading per region, in the server HTML, with links at the top that jump to each region. **This conflicts with the current "Region filter" requirement in `venue-pages`; the filter is removed and replaced.**
- Each card says how many events the venue held and in which years.
- The structured data lists every venue with its name and address.
- The description gives the real number of venues and regions and names the most used venues.
- Venues get a small card picture next to the original. Existing pictures are backfilled; the admin console makes one for each new picture.
- Two venues with a province but no region (both in CALABARZON) get their region.

Already done and out of scope: breadcrumbs (#39), alternative text and dimensions (#34). The address stays `/locations`. Card pictures for emcees and events are not part of this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `venue-pages`: the list is grouped by region and shows event counts; the region filter goes away.
- `seo-and-sitemap`: the venue list's description and structured data.
- `content-images`: which picture venue cards load.

## Impact

- `supabase`: one migration (`locations.card_image`, a trigger, `web_location_json`, `web_locations`), with checks.
- `packages/data`: venue list types. The mobile app keeps its own region filter and ignores the new fields.
- `apps/web`: the venues route and page, home page venue cards, SEO helpers.
- `apps/admin`: saving a venue picture also stores its card copy.
- Storage: about 60 more small files in the `images` bucket.
- No new dependency or environment variable.

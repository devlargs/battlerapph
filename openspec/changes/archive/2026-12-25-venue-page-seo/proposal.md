# Proposal

## Why

Issue #47: `/locations/the-takeover-lounge` shows an empty map box, because its map field holds a share link and Google refuses to be framed from one. Venue pages also say little (about 100 words), and their structured data has no map link, no coordinates, no performers and the most generic type there is.

## What Changes

- A venue has two map values: the embed address (framed) and an optional Google Maps link (opened). The Takeover Lounge gets a working embed and keeps its share link; B-Side's stored iframe snippet is reduced to its address.
- The page only frames a real embed address and always offers "Open in Google Maps" when a link is known.
- The admin console refuses a share link in the embed field.
- A summary in the server HTML: events, battles, years, first and latest event, and the emcees who battled there most, with links.
- Structured data: `EventVenue`, `hasMap`, `geo`, and events with an end date and performers.

Already done and out of scope: the photo's alternative text, dimensions and priority (#34), `<time>` on event dates (#43). The website's policy already allows Google Maps frames.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `venue-pages`: when the map shows, the map link and the summary.
- `seo-and-sitemap`: the venue's structured data.
- `security-headers`: a venue map loads under the policy.
- `catalog-management`: the two map fields and their checks.
- `shared-utils`: reading a map embed address.

## Impact

- `supabase`: one migration (`locations.google_maps_url`, two data fixes, `web_location_json`, two new read functions), with checks.
- `packages/utils`, `packages/data`: map helpers, venue stats and lineups.
- `apps/web`: venue route, page and structured data. `apps/admin`: venue form, table and API.
- The mobile app is unchanged.
- No new dependency or environment variable.

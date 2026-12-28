# Design

## Context

`web_top_locations(p_limit, p_min_events)` returns the busiest venues already ranked. The website asks for 8 through `topLocationsQueryOptions()`, in the route loader and in the home page.

## Goals / Non-Goals

**Goals:** two named venues never appear in the band, and the band still fills 8 tiles.

**Non-Goals:** an admin setting for hiding venues; changing the mobile app or the shared SQL function.

## Decisions

- **Filter on the website, not in SQL.** The request is for the website only, and the function is shared. The website asks for 8 plus the number of hidden venues, drops the hidden ones and keeps the first 8.
- **Match by venue id.** Names and slugs can be edited in the admin console; ids cannot.
- **One query option for the loader and the hook**, so the server-rendered data is the data the page reads.

## Risks / Trade-offs

- Hiding another venue needs a code change → the ids sit in one list in `lib/home-venues.ts`.

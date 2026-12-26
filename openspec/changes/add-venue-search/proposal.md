# Proposal

## Why

The Venues page lists 63 venues in region groups and has no search, while the battles, emcees and events lists do. A visitor who knows a venue's name or city has to scroll or use the browser's own find.

## What Changes

- The Venues page gets a search field under its header, in the same style as the other lists.
- It matches a venue's name, region, province and address, ignoring case, accents and punctuation. "NCR" finds the National Capital Region.
- Results stay grouped by region; the total, the region links and the region counts follow the search. Matching text is marked.
- The search is kept in the address (`/locations?q=makati`) so it can be shared. Such an address is marked `noindex, follow`, like the other searched lists.
- When nothing matches, the page says so and offers to clear the search.

Out of scope: filters, sorting, and any database change (the page already loads every venue).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `venue-pages`: adds "Venue search", "Venue search results" and "Venue search address".

## Impact

- `apps/web`: the Venues page and route, search setting validation, page cache rules, tests, `CHANGELOG.md`.
- No migration, dependency or environment variable.

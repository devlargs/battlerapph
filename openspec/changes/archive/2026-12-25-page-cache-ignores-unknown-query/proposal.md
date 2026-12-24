# Proposal

## Why

The page cache keys battle, emcee, event, venue, tournament and league pages on the whole query string. Facebook and Messenger add a unique `fbclid` to every link and campaigns add `utm_*`, so each of those visits renders the page from scratch (about 1 to 1.8 s to first byte instead of 0.3 s) and every copy can push a useful page out of the cache (issue #56).

## What Changes

- Cached pages vary only by the search settings they read. Any other name in the address is ignored by the server.
- Redirects from an old address to the current one keep the ignored names, so campaign tracking still sees them.
- A test fails when a list page gains a search setting that its cache rule does not include.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-and-sitemap`: "Crawlable list pages" separates cached copies by the settings a page reads instead of the whole query string, and a new requirement covers names no page reads.

## Impact

- `apps/web`: `lib/route-rules.ts`, `lib/canonical-address.ts`, `server/canonical-address.ts` and their tests.
- No data, dependency, environment or visual change.

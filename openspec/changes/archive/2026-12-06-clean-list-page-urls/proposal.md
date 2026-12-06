# Proposal

## Why

`/battles`, `/emcees` and `/events` answer a 307 to a copy of themselves with every default search value spelled out (`/battles?q=&page=1&sort=highest_viewed&league=&event=`). The page at the end of the redirect declares the bare address as its canonical, and the sitemap, nav links and breadcrumbs all point at the bare address too, so search engines get conflicting signals (issue #3).

## What Changes

- The list pages keep search settings that equal their default (`q` empty, `page` 1, the default `sort`, empty `league`/`event`) out of the URL.
- A bare list address answers 200 with no redirect; `?page=2` stays `?page=2`.
- An old address that spells the defaults out is redirected once to the clean address.
- The search validators move into `lib/` so they can be tested.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: "Crawlable list pages" now requires the bare list addresses to answer 200 without a redirect and default settings to stay out of the address.

## Impact

- `apps/web/src/routes/_app/{battles,emcees,events}/index.tsx`: search validation and a search middleware that strips defaults.
- New `apps/web/src/lib/list-search.ts` (validators + defaults) with tests.
- `apps/web/scripts/smoke-routes.mjs`: bare addresses must answer 200 with zero redirects.
- No database, env or dependency changes.

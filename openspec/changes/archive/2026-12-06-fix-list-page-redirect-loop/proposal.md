# Proposal

## Why

`/battles`, `/emcees` and `/events` never load when a page is requested from the server: every request answers `307` back to itself, so browsers show "too many redirects" and search engines cannot crawl the three main list pages (GitHub issue #1). The page cache in front of those routes drops the query string before the page renders, so the page keeps redirecting to the address with its search settings filled in, and that address arrives without them again.

## What Changes

- Server-cached pages under `/battles`, `/emcees`, `/events` and `/locations` receive their full query string, and each distinct query string is cached separately (so `/battles?page=2` and a battle's `?t=90` link no longer share a cached copy with the bare address).
- A unit test guards the cache rules, and a smoke check boots the production build and requests the list pages (with and without `?page=2`) asserting no redirect loop and that `page` survives. CI staging runs the smoke check after the build.

## Capabilities

### New Capabilities

### Modified Capabilities

- `seo-and-sitemap`: adds a requirement that list and detail pages answer server requests without a redirect loop and keep their query string.

## Impact

- `apps/web/vite.config.ts` (Nitro route rules), a new route-rules module and its test in `apps/web/src/lib/`.
- New smoke script for the built web server, `apps/web/package.json` script, `.github/workflows/ci-staging.yml` step.
- No database, dependency or environment variable changes.

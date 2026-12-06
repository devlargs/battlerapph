# Proposal

## Why

`/battles`, `/emcees` and `/events` only server-render their results for pages 1–20. Pages 21 and up (about 58 battle pages today) reach crawlers with no results, but they can still be indexed and point their canonical address at themselves, so empty pages end up in the index (issue #8).

## What Changes

- List pages whose page number is above the server-rendered limit (20) are marked `noindex, follow`, the same way text-query pages already are.
- The server-render limit itself stays. Every battle, emcee, event and venue is already in the sitemap, so search engines still find all of them.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: the "List page indexing" requirement also marks pages above the server-rendered page limit as not to be indexed.

## Impact

- `apps/web/src/lib/seo/list-search.ts` (new indexing decision helper plus unit tests)
- `apps/web/src/routes/_app/{battles,emcees,events}/index.tsx` (use the helper for `noindex`)

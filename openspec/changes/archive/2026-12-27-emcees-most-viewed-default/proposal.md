# Proposal

## Why

The website's emcees page opens in alphabetical order, so visitors first see names few people know. Battles already open on the most viewed; emcees should too.

## What Changes

- `/emcees` lists emcees by total YouTube views, highest first, unless another sort is picked.
- "Most viewed" becomes the first sort choice, followed by "A → Z" and "Z → A".
- "A → Z" moves to `/emcees?sort=alias_asc`. `/emcees?sort=views_desc` redirects to `/emcees`.
- Letter pages (`/emcees?letter=a`) stay in alphabetical order.
- Search engines index the most viewed order at `/emcees` only; both alphabetical orders are `noindex, follow`. The sitemap and `llms.txt` stop listing the old most viewed address.

This replaces the current spec, which makes "A → Z" the default and gives "Most viewed" its own indexed address.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the directory's default sort, and letter pages keeping alias order.
- `seo-and-sitemap`: emcee sort addresses, the emcees list description, and the sitemap entry.

## Impact

- `apps/web` only: list search settings, the emcees page and route, SEO paths and snippets, sitemap, `llms.txt`, smoke checks.
- No database change: `web_search_emcees` already supports `views_desc`.
- The mobile app keeps its own default.

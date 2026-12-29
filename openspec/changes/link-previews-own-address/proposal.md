# Proposal

## Why

Shared links to some pages do not preview as themselves. A battle's watch page
(`/battles/<slug>/watch`) tells link previews that its address is the battle's
lyrics page, so Facebook, Messenger and similar apps fetch that page instead and
show its card, which reads as if the watch link had no preview at all. Account
pages and the not-found page carry no preview tags at all, so they show a bare
link.

## What Changes

- The preview address (`og:url`) of every page is the page's own address. It is
  the canonical address everywhere except the watch page, which keeps naming the
  battle page as its canonical address for search engines but gives its own
  `/battles/<slug>/watch` address to link previews.
- Every page, including account pages and the not-found page, carries a preview
  title, description and the site's default image (with its size) when it has
  none of its own.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: link previews use the page's own address; pages without
  their own preview tags fall back to the site's.

## Impact

- `apps/web/src/lib/seo/head-tags.ts` (preview address, fallback tags) and its
  tests.
- `apps/web/src/routes/__root.tsx` (site-wide fallback preview tags).
- `apps/web/src/routes/_app/battles/$battleId/watch.tsx` (own preview address).
- Account pages (`/account/*`) head tags.
- No change to canonical addresses, robots rules, structured data or sitemap.

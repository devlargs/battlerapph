# Design

## Context

The sitemap route fetches every row of every kind through `web_sitemap_page` (1,000 rows per call, at most 20 calls per kind) and renders one `<urlset>`. `web_sitemap_page` orders by `updated_at desc` and returns no date for venues.

## Goals / Non-Goals

**Goals:** a protocol-compliant index; each child sitemap fetches only its own slice; accurate per-file `lastmod`.

**Non-Goals:** image or video sitemap extensions; changing `robots.txt`.

## Decisions

- **Stable slicing.** `web_sitemap_page` orders by `(created_at, id)` instead of `updated_at desc`, so editing a battle does not shuffle every split file. Alternative (keep updated order) would make every file change on every edit.
- **One index RPC.** `web_sitemap_index(p_chunk)` returns, per kind, an array holding the max `lastmod` of each `p_chunk`-sized slice in the same `(created_at, id)` order. The index route renders one entry per slice; list-page dates are the max of those arrays. One round trip instead of counting per kind.
- **Venue date** = `greatest(locations.updated_at, max(events.updated_at))` over events at that venue, computed in SQL for both RPCs.
- **File names.** `/sitemaps/<kind>.xml` for slice 1, `/sitemaps/<kind>-<n>.xml` for n ≥ 2, served by one route `/sitemaps/$file`. A pure `parseSitemapFile` in `lib/seo/sitemap.ts` maps the name to `{ kind, page }`; anything else is 404. A page past the last slice is 404 too (empty slice and page > 1).
- **Chunk fetch.** A child sitemap calls `web_sitemap_page` with offset `(page-1)*10000` in 1,000-row calls until 10,000 rows or a short page; no global cap.
- **Caching.** HTTP `cache-control` one hour as today, plus a per-key in-memory cache (one hour) in the service, as today.
- **Drop changefreq/priority** from output: ignored by Google, keeps files small.

## Risks / Trade-offs

- [The new migration must be applied before the web deploy, otherwise `web_sitemap_index` is missing] → apply the migration to the remote project as part of this change.
- [Ordering change in `web_sitemap_page`] → only the sitemap uses it.

## Migration Plan

Add `20261206000700_sitemap_index.sql` (`create or replace web_sitemap_page`, `create web_sitemap_index`, grants), apply it with `supabase db push`, then deploy web. Rollback: redeploy the old web; the old route works with the new `web_sitemap_page` (same shape, extra field).

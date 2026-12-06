# Proposal

## Why

`/sitemap.xml` is one list of every address (about 2,060 today). The loader silently stops after 20,000 rows per kind, one sitemap file is capped at 50,000 addresses by the protocol, and venues and the list pages carry no last-modified date, which is the only freshness signal search engines use (GitHub issue #9).

## What Changes

- `/sitemap.xml` becomes a sitemap index pointing at per-kind sitemaps: `/sitemaps/pages.xml`, `/sitemaps/battles.xml`, `/sitemaps/emcees.xml`, `/sitemaps/events.xml`, `/sitemaps/locations.xml`, split into `-2`, `-3`, … files of at most 10,000 addresses each.
- Each index entry carries the latest update of the addresses in that file.
- No silent cap: every battle, emcee, event and venue is listed however many there are.
- Venues get a last-modified date (the later of the venue's own update and its latest event update); the home, battles, emcees, events, locations and stats pages get the date of their latest item.
- `changefreq` and `priority` are dropped (search engines ignore them).
- Supabase: `web_sitemap_page` orders by creation so the split files stay stable and returns venue dates; new `web_sitemap_index` returns per-file dates.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: the Sitemap requirement changes from one list to an index of per-kind, split sitemaps with last-modified dates for every address.

## Impact

- `apps/web/src/routes/sitemap[.]xml.ts`, new `apps/web/src/routes/sitemaps/$file.ts`, `apps/web/src/lib/seo/sitemap.ts` (+ test), `apps/web/src/services/supabase/sitemap.ts`.
- New migration replacing `web_sitemap_page` and adding `web_sitemap_index`, with a check in `tools/src/migration-checks/web.mjs`.
- `robots.txt` still points at `/sitemap.xml`; no change there.

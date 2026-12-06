# Tasks

## 1. Database

- [x] 1.1 Add migration `20261206000700_sitemap_index.sql`: replace `web_sitemap_page` (stable order, venue `updatedAt`) and add `web_sitemap_index(p_chunk)` with grants; verify with a new check in `tools/src/migration-checks/web.mjs` and `npm run test -w battlerapph-tools`
- [x] 1.2 Apply the migration to the remote Supabase project; verify with `supabase migration list` and a live call to `web_sitemap_index`

## 2. Web

- [x] 2.1 `lib/seo/sitemap.ts`: add `buildSitemapIndexXml`, `parseSitemapFile`, `sitemapFileName`, `latestOf`; drop changefreq/priority; extend `sitemap.test.ts` (fails before, passes after)
- [x] 2.2 `services/supabase/sitemap.ts`: replace `fetchSitemapRefs` with `fetchSitemapIndex` and `fetchSitemapChunk` (no global cap, per-key cache)
- [x] 2.3 Route `/sitemap.xml` renders the index; new route `/sitemaps/$file` renders pages or a kind slice, 404 otherwise; verify with curl against the dev server
- [x] 2.4 CHANGELOG entry; `npm run typecheck`, `npm run test`, `npm run lint`, `npm run build` pass

## Workflow follow-up

- Archive the change with `/openspec-archive` and commit to `staging` with "fixes #9".

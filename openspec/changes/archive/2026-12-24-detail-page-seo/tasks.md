# Tasks

## 1. Sitemap

- [x] 1.1 Add a migration that adds `tournaments` to `web_sitemap_rows` and `web_sitemap_index`, extend the sitemap checks in `tools/src/migration-checks/web.mjs`, and verify `npm run test -w battlerapph-tools` passes
- [x] 1.2 Add `tournaments` to `SITEMAP_KINDS` and `/tournaments` to the static pages, update `sitemap.test.ts`, and verify the web tests pass
- [x] 1.3 Apply the migration to the remote Supabase project and verify `web_sitemap_index` returns a `tournaments` key

## 2. Snippets and structured data

- [x] 2.1 Add `lib/seo/page-snippets.ts` (emcee, battle, event, venue, tournaments, tournament builders) with tests covering each spec scenario
- [x] 2.2 Extend `entity-json-ld.ts` and `json-ld.ts` (ProfilePage + memberOf, event description/endDate, place events, video views/language/actor urls, organisation logo, tournaments ItemList) with tests
- [x] 2.3 Add `og:locale` to `seoHead` and verify `head-tags.test.ts`
- [x] 2.4 Wire the builders into the emcee, battle, event, venue, tournaments and tournament routes; verify `npm run typecheck` and the SSR output of a production build for each page kind

## 3. Wrap-up

- [x] 3.1 Add a CHANGELOG line for web and supabase; verify `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change once applied and verified.

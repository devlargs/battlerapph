# Tasks

## 1. Indexing setting

- [x] 1.1 Add `isIndexable` in `apps/web/src/lib/indexing.ts` with tests (`true`/`TRUE`/` true ` indexable; unset, empty, `false`, `1` not) — verify with `npx vitest run src/lib/indexing.test.ts`
- [x] 1.2 Export `INDEXABLE` from `src/config/site.ts`, type `VITE_INDEXABLE` in `src/vite-env.d.ts`, add it to `apps/web/.env.example` — verify with `npm run typecheck`

## 2. robots.txt and meta

- [x] 2.1 Add `robotsTxt(indexable, siteUrl)` in `src/lib/seo/robots.ts` with tests for both modes — verify with vitest
- [x] 2.2 Replace `public/robots.txt` with a `src/routes/robots[.]txt.ts` server route — verify by building and requesting `/robots.txt`
- [x] 2.3 Add `robots: noindex, nofollow` to the root head when not indexable — verify by requesting `/` on a build without the variable and with `VITE_INDEXABLE=true`

## 3. Release

- [x] 3.1 Add a CHANGELOG line; run root `npm run test`, `npm run typecheck`, `npm run build` — all pass
- [x] 3.2 Set `VITE_INDEXABLE=true` on the production web service in Railway (skip and report if access fails)

## Workflow follow-up

- Archive the change, commit to `staging` with `fixes #4`

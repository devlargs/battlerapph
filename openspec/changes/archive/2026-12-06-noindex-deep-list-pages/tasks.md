# Tasks

## 1. Indexing decision

- [x] 1.1 Add `shouldNoindexList({ q, page })` to `apps/web/src/lib/seo/list-search.ts` (true for a text query or page > `SSR_MAX_LIST_PAGE`), with `list-search.test.ts` covering it and `shouldSsrList`; verify with `npx vitest run src/lib/seo` in `apps/web`
- [x] 1.2 Use it for `noindex` in the battles, emcees and events list routes; verify with `npm run typecheck`

## 2. Verification

- [x] 2.1 Run the web dev server and confirm `/battles?page=21` has `<meta name="robots" content="noindex, follow">` while `/battles?page=20` does not; then `npm run test`, `npm run typecheck`, lint and build pass

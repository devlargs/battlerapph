# Tasks

## 1. Default order

- [x] 1.1 Make `views_desc` the default emcees sort and resolve letter pages to `alias_asc` through `emceesOrder`, used by the route loader and the page; verify with `list-search-params.test.ts`
- [x] 1.2 Show "Most viewed" first in the sort choices, filling the spare width on phones; verify in the running app at phone and desktop widths

## 2. Search engines

- [x] 2.1 Update emcee addresses, `noindex` rule and list description; verify with `list-search.test.ts` and `page-snippets.test.ts`
- [x] 2.2 Drop the old most viewed address from the sitemap and `llms.txt`; verify with `sitemap.test.ts` and `llms.test.ts`
- [x] 2.3 Update the smoke check, `apps/web/CLAUDE.md` and `CHANGELOG.md`; verify `/emcees?sort=views_desc` redirects to `/emcees` in the running app

## 3. Whole-repo checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

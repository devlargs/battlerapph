# Tasks

## 1. Website

- [x] 1.1 Give each cached page rule the list of names its pages read; verify with a test that every list covers `list-search-params.ts`
- [x] 1.2 Keep ignored names on redirects; verify with unit tests, including that removed defaults stay removed

## 2. Finish

- [x] 2.1 Check a production build: different `fbclid` values answer `x-cache: HIT`, `/battles?page=2` and `?page=3` differ, slug redirects keep `fbclid`, and a browser shows no hydration warning and sends the campaign names to analytics
- [x] 2.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

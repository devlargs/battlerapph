# Tasks

## 1. Website

- [ ] 1.1 Limit the age of served copies in `route-rules.ts`; verify with unit tests that archive pages total one hour
- [ ] 1.2 Add `useArchiveQuery` and use it for archive data in hooks and list loaders; verify with a unit test that old page data is not fetched again and signed-in data keeps 5 minutes

## 2. Finish

- [ ] 2.1 Check a production build: a copy 20 minutes old is served, one 61 minutes old is rendered again, and a browser opening a battle, emcee, events, venues and home page from a 10-minute-old copy requests no page data
- [ ] 2.2 Update `apps/web/CLAUDE.md` and the changelog; verify root tests and typecheck pass

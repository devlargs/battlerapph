# Tasks

## 1. Database

- [ ] 1.1 Add a migration giving `web_event_years` an optional league, with a check in `tools/src/migration-checks/web.mjs` that a league's counts match its searched events; `npm run test` passes
- [ ] 1.2 Apply it to the remote project and confirm Motus lists no year before 2021
- [ ] 1.3 Add the `supabase/CHANGELOG.md` line

## 2. Website

- [ ] 2.1 Pass the league through `fetchEventYears` and `eventYearsQueryOptions`, keyed per league; typecheck passes
- [ ] 2.2 Keep the league in year addresses and in the loader, with `list-search-params` and `list-search` tests
- [ ] 2.3 Scope `EventYearLinks` to the league, keep the league in its links, and mark "All" on a league's whole list
- [ ] 2.4 Give the league's years in the description, with a `page-snippets` test
- [ ] 2.5 Update `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`

## 3. Verification

- [ ] 3.1 In the running site, pick Motus, then a year, then "All", at phone and desktop widths
- [ ] 3.2 `npm run test` and `npm run typecheck` pass

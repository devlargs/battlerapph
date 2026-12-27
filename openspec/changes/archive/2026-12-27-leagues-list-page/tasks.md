# Tasks

## 1. Data

- [x] 1.1 Add the `web_leagues` migration and checks in `tools/src/migration-checks/league-pages.mjs`; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Add the row type, `fetchLeagues` and `leaguesQueryOptions` to `packages/data`; verify with its typecheck
- [x] 1.3 Push the migration to the remote project; verify `web_leagues` answers with the anon key

## 2. Website

- [x] 2.1 Add the `/leagues` route and page; verify in the running app at 320, 768 and 1280 px in both themes
- [x] 2.2 Add Leagues below Venues in the footer only; verify with `AppShell.test.tsx`
- [x] 2.3 Run league breadcrumbs through Leagues; verify in the running app
- [x] 2.4 Add the list's description and structured data, the sitemap entry and the `llms.txt` link; verify with `page-snippets.test.ts`, `sitemap.test.ts` and `llms.test.ts`
- [x] 2.5 Update both changelogs and `apps/web/CLAUDE.md`

## 3. Whole-repo checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

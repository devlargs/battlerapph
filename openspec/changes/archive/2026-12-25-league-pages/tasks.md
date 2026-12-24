# Tasks

## 1. Database

- [x] 1.1 Add the migration (rename, `web_league_detail`, league slugs in rows, sitemap leagues) with checks in `tools/src/migration-checks/league-pages.mjs`; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the league reads "FlipTop" and `web_league_detail('fliptop')` returns its counts

## 2. Shared data

- [x] 2.1 Add league types, query, query options and `leaguePath`; let `resolveReferenceHref` take a league link and keep the mobile app on its events list; verify the package and mobile tests and typecheck pass

## 3. Website

- [x] 3.1 Add `/leagues/$leagueId` with its page, snippet, breadcrumbs and organisation data, and the cache rule; verify with tests and by opening the page at phone and desktop widths
- [x] 3.2 Point every league name at the league page; verify no `/battles?q=` or `/events?league=` league link is left on served pages
- [x] 3.3 Add leagues to the sitemap and league addresses to event and emcee structured data; verify with tests and `/sitemaps/leagues.xml`

## 4. Finish

- [x] 4.1 Update CHANGELOGs and CLAUDE.md files; verify `npm run test` and `npm run typecheck` pass at the root

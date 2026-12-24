# Tasks

## 1. Database

- [ ] 1.1 Add the migration with `web_battle_years` and `web_year_battles`, a check in `tools/src/migration-checks/web.mjs` and a changelog line; verify the migration replay passes
- [ ] 1.2 Apply it to the hosted project; verify the years add up to the number of battles

## 2. Shared data

- [ ] 2.1 Add types, queries and query options for years and a year's battles; verify the package tests and typecheck pass

## 3. Website

- [ ] 3.1 Numbered pagination with "All pages"; verify with tests of the page window and by opening the lists at phone and desktop widths
- [ ] 3.2 Raise the server-rendered limit, index by real total, and add the latest-battles address, breadcrumbs and descriptions; verify with tests and served HTML
- [ ] 3.3 Year pages, year links and sort links on the battles list; verify with search-parameter tests and served HTML, including the 404
- [ ] 3.4 Add the latest battles and year pages to the sitemap; verify with tests and `/sitemaps/pages.xml`

## 4. Finish

- [ ] 4.1 Update CLAUDE.md and the web changelog; verify every battle is linked from an indexable page of a production build, and that root tests and typecheck pass

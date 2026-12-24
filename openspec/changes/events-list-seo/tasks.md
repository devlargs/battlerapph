# Tasks

## 1. Database

- [x] 1.1 Add the migration (year parameter, `web_event_years`), checks in `tools/src/migration-checks` and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the year counts add up to the number of dated events and a six-argument search still works

## 2. Shared data

- [x] 2.1 Add the type, query and query options for years and the year filter; verify the package tests and typecheck pass

## 3. Website

- [x] 3.1 Year parameter, addresses, indexing rules, titles, descriptions and named list entries; verify with tests
- [x] 3.2 Year links and year heading; verify at phone and desktop widths
- [x] 3.3 Add the year pages to the sitemap; verify with tests and `/sitemaps/pages.xml`

## 4. Finish

- [x] 4.1 Update CLAUDE.md and the web changelog; verify the served HTML (robots, canonical, `<time>` on every event date) and that root tests and typecheck pass

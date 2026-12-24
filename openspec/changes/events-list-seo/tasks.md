# Tasks

## 1. Database

- [ ] 1.1 Add the migration (year parameter, `web_event_years`), checks in `tools/src/migration-checks` and a changelog line; verify the migration replay passes
- [ ] 1.2 Apply it to the hosted project; verify the year counts add up to the number of dated events and a six-argument search still works

## 2. Shared data

- [ ] 2.1 Add the type, query and query options for years and the year filter; verify the package tests and typecheck pass

## 3. Website

- [ ] 3.1 Year parameter, addresses, indexing rules, titles, descriptions and named list entries; verify with tests
- [ ] 3.2 Year links and year heading; verify at phone and desktop widths
- [ ] 3.3 Add the year pages to the sitemap; verify with tests and `/sitemaps/pages.xml`

## 4. Finish

- [ ] 4.1 Update CLAUDE.md and the web changelog; verify the served HTML (robots, canonical, `<time>` on every event date) and that root tests and typecheck pass

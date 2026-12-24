# Tasks

## 1. Database

- [x] 1.1 Add the migration (letter parameter, record, battle count and hometown on hits, `web_emcee_letters`), checks in `tools/src/migration-checks` and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the letter counts add up to the number of emcees and a four-argument search still works

## 2. Shared data

- [x] 2.1 Add types, queries and query options for letters and the letter filter; verify the package tests and typecheck pass

## 3. Website

- [x] 3.1 Letter parameter, addresses, indexing rules, titles, descriptions and named list entries; verify with tests
- [x] 3.2 Letter links, sort links, card facts and `nofollow` social links; verify at phone and desktop widths
- [x] 3.3 Add the letter pages and the most-viewed list to the sitemap; verify with tests and `/sitemaps/pages.xml`

## 4. Finish

- [x] 4.1 Update CLAUDE.md and the web changelog; verify served HTML of a production build shows records on every card, and that root tests and typecheck pass

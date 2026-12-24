# Tasks

## 1. Database

- [x] 1.1 Migration: video fields in `web_sitemap_page`, a check and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the first page of battles returns videos

## 2. Website

- [x] 2.1 Maintenance answers 503 on the requested address; check Railway health checks; verify with tests and a maintenance build
- [x] 2.2 Robots rules, `/debug` in development only, settings title, Tournaments link; verify with tests and a production build
- [x] 2.3 Failed main lists and failed renders answer 500 and are not stored; verify in a production build with the database cut off, then restored, and with a component that throws
- [x] 2.4 Video entries in the battles sitemap; verify with tests and well-formed XML from a production build
- [x] 2.5 Extend the smoke test (503, 404 on `/debug`); verify it passes in both modes

## 3. Finish

- [x] 3.1 Update CLAUDE.md files and changelogs; verify root tests and typecheck pass

# Tasks

## 1. Database

- [ ] 1.1 Migration: video fields in `web_sitemap_page`, a check and a changelog line; verify the migration replay passes
- [ ] 1.2 Apply it to the hosted project; verify the first page of battles returns videos

## 2. Website

- [ ] 2.1 Maintenance answers 503 on the requested address; check Railway health checks; verify with tests and a maintenance build
- [ ] 2.2 Robots rules, `/debug` in development only, settings title, Tournaments link; verify with tests and a production build
- [ ] 2.3 Failed main lists answer 500 and are not stored; verify in a production build with the database cut off, then restored
- [ ] 2.4 Video entries in the battles sitemap; verify with tests and well-formed XML from a production build
- [ ] 2.5 Extend the smoke test (503, 404 on `/debug`); verify it passes in both modes

## 3. Finish

- [ ] 3.1 Update CLAUDE.md files and changelogs; verify root tests and typecheck pass

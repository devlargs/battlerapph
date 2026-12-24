# Tasks

## 1. Data

- [ ] 1.1 Add a migration making `web_site_stats()` return `lines` from the table estimate, a check in `tools/src/migration-checks/web.mjs`, and `lines` on `SiteStats` (verify: `npm run test`)
- [ ] 1.2 Apply the migration to the hosted project (verify: the function returns `lines`)

## 2. Head and structured data

- [ ] 2.1 Shared default title and description in `config/site.ts`, used by the home route, the root route and `manifest.json` (verify: server HTML)
- [ ] 2.2 One organisation and website graph with ids, description, alternate names and languages; battle videos point at the organisation id (verify: unit tests)

## 3. Home page

- [ ] 3.1 Site statement band with the page's only H1 and copy from `lib/home-intro.ts`; featured match-up as H2 with spaces around "vs" (verify: unit tests, server HTML has one H1)
- [ ] 3.2 Roster from the most viewed emcees in the loader and the page (verify: server HTML links Sinio, Shernan, Tipsy D first)
- [ ] 3.3 Name "Battle Rap Philippines" in the footer description

## 4. Wrap-up

- [ ] 4.1 Changelog lines; `npm run test` and `npm run typecheck` pass from the root

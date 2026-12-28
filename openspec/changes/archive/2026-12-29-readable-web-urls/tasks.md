# Tasks

## 1. Database

- [x] 1.1 Add a migration returning `targetEmceeSlug`, `targetLeagueSlug`, `targetEventSlug` and the judge's `slug` from `web_battle_detail`, with a check in `tools/src/migration-checks/web.mjs`; `npm run test` passes
- [x] 1.2 Apply it to the remote project and confirm a battle with emcee highlights returns their slugs
- [x] 1.3 Add the `supabase/CHANGELOG.md` line

## 2. Shared data

- [x] 2.1 Add the new fields to the types and use them in `resolveReferenceHref`, with tests for emcees, events and leagues outside the battle
- [x] 2.2 Add league handle helpers to `links.ts`, with tests

## 3. Website

- [x] 3.1 Resolve the league in the loaders of the four lists, redirecting ids and former slugs, with tests
- [x] 3.2 Use slugs in `LeagueFilter`, the tournaments dropdown and the league page's links
- [x] 3.3 Link judges by slug
- [x] 3.4 Read the tournaments' year as a number, so its address has no quotes, with tests
- [x] 3.5 Update `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`

## 4. Mobile

- [x] 4.1 Accept a league slug on the events screen

## 5. Verification

- [x] 5.1 Crawl the running site and find no id in any link; id addresses answer 301 to the slug
- [x] 5.2 In a browser, pick a league on each list and check the address, and check the reference chips and judge links
- [x] 5.3 `npm run test` and `npm run typecheck` pass

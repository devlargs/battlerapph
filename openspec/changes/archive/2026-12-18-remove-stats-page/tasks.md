# Tasks

## 1. Website

- [x] 1.1 Delete the `/stats` route, `ReferenceStats` and `reference-leaderboard-links` (and its test); regenerate the route tree; verify `npx turbo run typecheck --filter=webapp` passes
- [x] 1.2 Remove the Stats links from the header menu, footer and error page; verify `grep -rn "'/stats'" apps/web/src` finds nothing outside the commented home block
- [x] 1.3 Drop `/stats` from the sitemap static pages and route cache rules, and update `sitemap.test.ts`; verify web tests pass
- [x] 1.4 Add a user-facing line under `## [Unreleased]` in `apps/web/CHANGELOG.md`

## 2. App links and mobile

- [x] 2.1 Remove `/stats` from `APP_LINK_EXACT_PATHS` in `@battlerapph/utils`, move `/stats` to the "stays on the website" cases in its test, and update `apps/web/src/lib/app-links.test.ts`; verify utils and web tests pass
- [x] 2.2 Remove the mobile Stats screen, its `Stack.Screen`, the More list entry and the `/stats` intent filter in `app.json`; verify the mobile typecheck and tests pass
- [x] 2.3 Update the in-flight `mobile-app-browse` change so its specs and tasks no longer promise a Stats screen or `/stats` app link

## 3. Future spec

- [x] 3.1 Create the `stats-page` change (proposal, specs, tasks) describing the leaderboards page, its links, sitemap entry and app link as they were; verify `openspec validate stats-page` passes

## 4. Integration

- [x] 4.1 Run `npm run test` and `npm run typecheck` from the root; both pass for every package touched here (the `@battlerapph/data` `line-progress` test already fails on `staging`: `getLineProgress` is gone but its test remains)

## Workflow follow-up

- Archive the change and verify `openspec/specs/reference-leaderboards`, `site-navigation` and `seo-and-sitemap` read correctly.

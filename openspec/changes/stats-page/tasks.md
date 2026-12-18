# Tasks

## 1. Website

- [ ] 1.1 Restore the `/stats` route, `ReferenceStats` and `reference-leaderboard-links` (with its test) from git; regenerate the route tree; verify `npx turbo run typecheck --filter=webapp` passes and `/stats` renders the seven sections locally
- [ ] 1.2 Re-add Stats to the header menu, footer and error page; verify the links open `/stats`
- [ ] 1.3 Re-add `/stats` to the sitemap static pages (lastmod = latest content) and route rules (`swr` 15 minutes), and update `sitemap.test.ts`; verify web tests pass
- [ ] 1.4 Decide whether to un-comment the home page "Most referenced" block; if so, verify its "Full leaderboards" link opens `/stats`
- [ ] 1.5 Add a user-facing line under `## [Unreleased]` in `apps/web/CHANGELOG.md`

## 2. App links and mobile

- [ ] 2.1 Put `/stats` back in `APP_LINK_EXACT_PATHS` and in the "opens the app" cases of the utils and web app-link tests; verify they pass
- [ ] 2.2 Restore the mobile Stats screen, its `Stack.Screen`, the More item and the `/stats` intent filter in `app.json`; verify the mobile typecheck and tests pass and line entries open the battle's Lyrics tab at the line

## 3. Integration

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

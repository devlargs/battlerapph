# Proposal

## Why

The `/stats` reference leaderboards were taken down by `remove-stats-page` while the reference data is too thin for the rankings to mean much. This change holds the page's full behavior so it can be restored once enough battles have references and parodies. It is not applied yet: apply it when the data is ready.

## What Changes

- Bring back `/stats` on the website: "Reference leaderboards" with seven sections (Emcees, Events, Leagues, Lines, Verse groups, Parodied lines, Parodied verse groups), up to 20 entries each.
- Link Stats again from the header menu, footer and error page.
- List `/stats` in the sitemap (dated by the latest content) and cache it for 15 minutes.
- Make `/stats` an app link again and bring back the mobile Stats screen and its More entry.
- Optionally restore the hidden "Most referenced" block on the home page, whose "Full leaderboards" link needs this page.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `reference-leaderboards`: the leaderboard requirements return and the "no stats page" requirement goes.
- `site-navigation`: the footer links to Stats again.
- `seo-and-sitemap`: the sitemap lists the stats page again.

## Impact

- Web: restore from git (the commit that removed the page) `apps/web/src/routes/_app/stats/index.tsx`, `apps/web/src/components/ReferenceStats.tsx`, `apps/web/src/lib/reference-leaderboard-links.ts` and its test; re-add the nav, footer, error-page, sitemap, route-rule and app-link entries.
- Shared: `/stats` back in `APP_LINK_EXACT_PATHS` (`@battlerapph/utils`).
- Mobile: restore `apps/mobile/src/app/stats.tsx`, its `Stack.Screen`, the More item and the `/stats` intent filter in `app.json`; a new app build.
- Data: none. `referenceLeaderboardsQueryOptions` and the web hook were kept.

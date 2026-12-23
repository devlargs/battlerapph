# Proposal

## Why

The reference leaderboards on `/stats` are not ready to show yet: the reference data behind them is still thin, so the rankings are not meaningful. We are taking the page down for now and keeping its full behavior in a separate, not-yet-applied change (`stats-page`) so it can come back later without re-deriving it.

## What Changes

- Remove the website's `/stats` page. `/stats` answers the site's normal 404 page.
- Remove the Stats links from the header menu, footer and the error/not-found page.
- Drop `/stats` from the sitemap and from the page cache rules.
- Stop `/stats` from opening the mobile app (app links) and remove the app's Stats screen and its entry in the More list.
- Add the `stats-page` change under `openspec/changes/` that describes the page as it was, for restoring it later.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `reference-leaderboards`: the leaderboard requirements are removed; the site states it has no stats page.
- `site-navigation`: the footer no longer links to Stats.
- `seo-and-sitemap`: the sitemap no longer lists the stats page.

## Impact

- Web: `/stats` route, `ReferenceStats` component and its link helper, navigation, footer, error page, sitemap, route cache rules, app-link file tests.
- Shared: `@battlerapph/utils` app-link paths.
- Mobile: Stats screen, More list, Android app-link paths in `app.json`. Needs a new app build to drop the link.
- No data, query, migration or Supabase changes; `referenceLeaderboardsQueryOptions` and the leaderboard query stay for the later return.

# Proposal

## Why

Issue #37: the archive's one league is stored as "Fliptop" while the league writes its name "FlipTop", so nearly every page title carries the wrong spelling. The league also has no page of its own: league links across the site lead to `noindex` searches or to filtered lists that can never rank, so the word most visitors search for lands nowhere.

## What Changes

- Rename the league "Fliptop" to "FlipTop" (its slug stays `fliptop`). Event, tournament, battle and venue names were checked on 2026-12-25: all already read "FlipTop".
- Add a league page, `/leagues/<slug or id>`: what the league is, how many events, battles, emcees and tournaments the archive holds, its most watched battles, its latest events, and its tournaments with their champions.
- Every league name shown as a link on the website leads to that page, replacing the `/battles?q=` and `/events?league=` links; league names on event and tournament cards and pages, and on venue pages, become links too.
- Add leagues to the sitemap, give the page breadcrumbs and organisation structured data, and use its address wherever structured data names the league.

Out of scope: a `/leagues` index (there is one league today; it is added with the second), a league screen in the mobile app (it keeps linking to its filtered events list), and corrections or feedback on the league page.

## Capabilities

### New Capabilities

- `league-pages`: the public page of one league: address, content, and what it tells search engines.

### Modified Capabilities

- `seo-and-sitemap`: leagues in the sitemap; league addresses in event and emcee structured data.
- `site-navigation`: where league names link; not-found page covers leagues.
- `battle-browsing`: the league on a battle card links to the league page.
- `battle-detail`: the league in the battle header links to the league page.
- `battle-watch-mode`: league highlight chips link to the league page. This reverses the "SHALL NOT link to a `/leagues` path" rule from #23, which existed only because the route did not.
- `emcee-profiles`: the listed leagues link to their pages.

## Impact

- `supabase`: one migration (rename, `web_league_detail`, `leagueSlug` in battle, event and tournament rows, league slug in venue events, leagues in the sitemap functions) and checks in `tools/src/migration-checks/`.
- `packages/data`: league types, query, query options, `leaguePath`; `resolveReferenceHref` takes the app's league link.
- `apps/web`: new route and component, SEO helpers, sitemap kinds, cache rule, and the components that show a league name.
- `apps/mobile`: passes its own league link to `resolveReferenceHref`; no visible change.
- No new dependency or environment variable. The migration goes out before the website build that reads it.

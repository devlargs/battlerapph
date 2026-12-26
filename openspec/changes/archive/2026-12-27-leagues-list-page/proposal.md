# Proposal

## Why

The archive now holds more than one league, but there is no page that lists them. A visitor can only reach a league from a battle, event or tournament that names it.

## What Changes

- A new page at `/leagues` lists every league with its logo, description, years active and number of events, battles and emcees. Each entry opens the league's page.
- The footer's Browse links gain "Leagues", below "Venues". The header, the mobile menu and the fallback pages do not change.
- A league page's breadcrumbs run Home, Leagues, the league.
- The sitemap and `llms.txt` list the new page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `league-pages`: the leagues list, its search metadata, and breadcrumbs through it.
- `site-navigation`: the footer links to Leagues.
- `seo-and-sitemap`: the sitemap lists the leagues page.

## Impact

- `supabase`: a new read-only function, `web_leagues`, with a migration check. No table changes.
- `packages/data`: the query, its row type and query options.
- `apps/web`: route, page component, footer, league breadcrumbs, sitemap, `llms.txt`.
- The mobile app and the admin console do not change.

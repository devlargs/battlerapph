# Proposal

## Why

Filtering a list by league puts a database id in the address: `/events?league=leg_455e6d68-4718-4680-9c24-01096d260484`. It says nothing to a reader or a search engine. A crawl of the site and a read of every link the pages build after loading found ids in these places:

- the `league` filter of `/events`, `/battles`, `/emcees` and `/tournaments`, with every sort, year and page link built from it, and the four counts on a league page;
- lyric reference chips that highlight an emcee, event or league that is not part of the battle;
- the name of a judge who is an emcee, on the battle page.

The tournaments' year filter was also unreadable: `/tournaments?year=%222020%22`.

Every league, battle, emcee, event, venue and tournament in the archive has a slug, so none of these needs an id.

## What Changes

- The `league` filter carries the league's slug: `/events?league=motus`.
- An address with a league's id or former slug redirects permanently (301) to the current slug, keeping the other filters, so shared and indexed links keep working.
- The tournaments' year filter reads `/tournaments?year=2020`.
- Reference chips and judges link to slug addresses.
- The mobile app, which opens `/events` links from the website, understands a league slug.

Out of scope: indexing league-filtered lists (they stay `noindex`; the league page is the page to rank), and the ids in the admin console's addresses.

## Capabilities

### New Capabilities

### Modified Capabilities
- `seo-and-sitemap`: no page links to an id address of a record that has a slug; filtered lists are canonical to their slug address.
- `content-identity`: a league filter given by id or former slug redirects to the current slug.
- `event-pages`, `battle-browsing`: the league filter is addressed by slug.
- `tournament-pages`: the league filter is addressed by slug and the year as plain digits.
- `battle-watch-mode`: reference chips link by slug.
- `battle-detail`: a judge's profile link uses the slug.

## Impact

- `supabase`: `web_battle_detail` also returns the slugs of referenced emcees, leagues and events, and of judges (new migration; only adds fields).
- `packages/data`: reference and judge types, reference links, league link helpers.
- `apps/web`: loaders and filters of the four lists, league page links, judge links.
- `apps/mobile`: the events screen's league setting.

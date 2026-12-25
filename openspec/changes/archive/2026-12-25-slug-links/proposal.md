# Proposal

## Why

Lists and the home page link to emcees, events and venues by record id (`/emcees/emc_…`) although each has a readable address. Both addresses answer 200 with the full page, so search engines crawl every record twice and our own links vote for the address we do not want ranked (issue #53: 82 id links on `/battles` alone, on each of 57 pages).

## What Changes

- Battle rows carry each emcee's and the event's slug; event rows carry the venue's slug and name.
- The battle list, home page, league pages and event list link with the slug, and use the id only for a record without one.
- An event card's venue link reads as the venue's name instead of "Venue".
- An address by id redirects permanently (301) to the slug address when the record has a slug. This reverses the current `content-identity` scenario "Address by id", which shows the page without a redirect.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-identity`: "Former addresses redirect" also covers addresses by id.
- `event-pages`: "Event cards" names the venue in its link.
- `seo-and-sitemap`: new requirement that links in the served page use the slug address.

## Impact

- `supabase`: one migration replacing `web_battle_hit` and `web_event_hit` (added fields only), checks in `tools`.
- `packages/data`: search row types.
- `apps/web`: `Battles`, `Home`, `LeagueDetail`, `Events`, `lib/former-slug.ts`.
- The mobile app reads the same rows and ignores the new fields. No new dependency or environment variable.

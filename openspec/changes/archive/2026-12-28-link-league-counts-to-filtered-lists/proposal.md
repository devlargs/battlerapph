# Proposal

## Why

A league page shows how many events, battles, emcees and tournaments the league has, but the numbers lead nowhere. A visitor who sees "1,493 battles" expects to open those battles.

## What Changes

- Each of the four numbers on a league page opens its list filtered by that league. A number that is 0 or unknown stays plain text.
- `/battles` and `/emcees` gain a league filter (`league` in the address and a league dropdown), like the one `/events` and `/tournaments` already have.
- An emcee belongs to a league when they are in at least one battle from that league's events, the same rule the league page counts by, so the list's total equals the number clicked.
- League-filtered battle and emcee lists are kept out of search results, like filtered events lists.

Out of scope: the `/leagues` list, where the whole entry opens the league, and the mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `league-pages`: the counts link to the filtered lists.
- `battle-browsing`: league filter on `/battles`.
- `emcee-profiles`: league filter on `/emcees`.
- `seo-and-sitemap`: canonical address and `noindex` of the filtered lists.

## Impact

- `supabase`: `web_search_emcees` gains an optional `p_league_id`; migration and check.
- `packages/data`: emcee query and query options take a league.
- `apps/web`: league page, battle and emcee lists, their routes, search settings and list addresses.

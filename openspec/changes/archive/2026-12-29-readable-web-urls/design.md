# Design

## Context

The list functions (`web_search_battles`, `web_search_emcees`, `web_search_events`, `web_event_years`, `web_tournaments`) filter by league id. `web_filter_leagues` already returns every league with its id and slug, and three of the four lists load it for the dropdown. `web_league_detail` also matches former slugs. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** no id in any address a visitor or crawler can reach by following links; old id addresses still work.

**Non-Goals:** changing how lists query the database, or what is indexed.

## Decisions

- **The website turns the slug into an id before querying.** The list route's loader looks the league up in the filter leagues, and only for an unlisted value asks `web_league_detail`, which knows former slugs. Teaching five SQL functions to take a slug was rejected: more to change, and the redirect needs the lookup anyway.
- **The loader returns the league's id and the page reads it from there**, so the server and the browser always filter by the same league.
- **301 from the loader**, like the detail pages do for former slugs. It runs before the check that skips server rendering for searches, so `?q=` addresses redirect too.
- **An unknown league keeps today's behaviour**: an empty list with "Clear filter", `noindex`.
- **Referenced and judging slugs come from `web_battle_detail`.** The browser cannot derive them, and an extra request per chip would be wasteful. The fields are optional in the types, and links fall back to the id.
- **The mobile app resolves the slug on its events screen** from the leagues it already loads, and waits for them only when a league is set. Its own links keep passing ids; they are not public addresses.

## Risks / Trade-offs

- [Filtered lists now need the league list to load] → it is cached, and failing is better than showing every league's battles under one league's address.

## Migration Plan

Apply the migration first; it only adds fields, so the deployed website is unaffected. Rollback: restore the previous function body.

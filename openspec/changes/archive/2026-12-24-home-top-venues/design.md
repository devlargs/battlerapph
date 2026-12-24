# Design

## Context

`web_locations` returns venues alphabetically with no event counts; the home page took its first 8. The venue list page also uses it, so it can't simply be re-sorted.

## Goals / Non-Goals

**Goals:** rank venues by events held in the database, return only what the home band needs.

**Non-Goals:** changing `/locations` ordering; counting battles instead of events.

## Decisions

- **New RPC `web_top_locations(p_limit, p_min_events)`** (defaults 8 and 2), `security invoker`, granted to anon/authenticated/service_role like other `web_*` functions. Returns `{ locations: [...web_location_json + eventCount], totalCount }` so the band's kicker needs no second query. Alternative: count client-side from all events — rejected, it would load every event on the home page.
- **Threshold of 2 events** matches "frequently used": live data has 30+ venues with 2+ events, so 8 always fill today.
- **Tile shows `N events`** (singular "event" is impossible given the threshold, but the formatter handles 1 anyway).

## Risks / Trade-offs

- [The new query replaces the home page's use of `web_locations`] → `/locations` keeps its own query; the home prefetch switches to the new options.

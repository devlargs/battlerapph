# Design

## Context

Every public read of a venue goes through a `web_*` SQL function (the web never selects from `locations` directly). `locations.is_complete` already exists (default `false`) and the admin's Complete switch sets it. The web already renders "no venue" for events without one and "Venue not found" when `web_location_detail` returns null.

## Goals / Non-Goals

**Goals:** hide incomplete venues from every public surface with one migration.

**Non-Goals:** the admin console; RLS on `locations` (the data stays readable, as all content is); a user's own feedback history, which keeps naming the venue they wrote about.

## Decisions

- Filter in the database, not the web: one place, covers the future mobile app, and server HTML, sitemap and JSON-LD all follow.
- Lists and counts add `where loc.is_complete`. Embedded venues change their join to `left join ... on loc.id = ev.location_id and loc.is_complete` (or add `and loc.is_complete` where the join is inner and the venue object is optional), so the event row stays and only its venue drops.
- `web_location_detail` returns null for an incomplete venue, so the existing not-found path answers 404. `web_location_events/stats/lineups` take a venue id and are only reached after the detail; they are left alone.
- `web_sitemap_index` counts from `web_sitemap_rows`, so filtering the rows covers it.
- Functions are recreated from their latest definitions unchanged except for the venue filter.

## Risks / Trade-offs

- New venues start incomplete, so an admin must switch Complete on before an event's venue shows. Intended.
- Copying large function bodies (`web_battle_detail`, `web_event_detail`) risks drift; the migration check replays the newest definition and asserts behaviour for both a complete and an incomplete venue.

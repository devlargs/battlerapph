# Proposal

## Why

The admin console marks each venue Complete or not. A venue that is not complete may still have a wrong name, address, picture or map, yet the public site shows it everywhere it shows a complete one. Until an admin finishes it, it should not appear on the website at all.

## What Changes

- A venue whose Complete switch is off is left out of the public site:
  - not listed on `/locations` (nor counted in its total), and not among the home page's top venues;
  - its page `/locations/<id or slug>` answers "Venue not found" (404), like an unknown venue;
  - not in the sitemap, and not counted in the site's venue total;
  - on event, battle, emcee and tournament pages (and event lists and search hits) the event's venue is shown as if none were recorded: no name, no link, no address in the facts or structured data.
- The admin console is unchanged; it still lists and edits every venue.
- Today all 81 venues are complete, so nothing disappears now; the rule applies when an admin switches one off or adds a new one (new venues start incomplete).

## Capabilities

### New Capabilities

### Modified Capabilities
- `venue-pages`: venues that are not complete are not shown on the website.

## Impact

- One new migration replacing the `web_*` functions that read venues: `web_locations`, `web_top_locations`, `web_location_detail`, `web_sitemap_rows`, `web_site_stats`, `web_event_detail`, `web_event_hit`, `web_battle_card`, `web_battle_detail`, `web_emcee_latest_events`, `web_tournament_venues`, plus a migration check in `tools/src/migration-checks/`.
- No web or shared-package code change: the web already handles "no venue" and "Venue not found".
- SEO: incomplete venue pages drop out of the sitemap and answer 404, which is intended; complete venues keep every field titles, descriptions and structured data read.

# Proposal

## Why

Adding many events at once is slowed down most by finding each event's venue, date and picture. Superadmins want to create the events first and fill those in later. Events created this way start as not complete, and an unfinished event should not appear on the public site until an admin finishes it. Each event usually has a YouTube playlist of its battles, which the "Add multiple" battles window can read; today the link has to be found and pasted again every time.

## What Changes

- Admin "Add multiple" events: location, date and picture become optional. Name and league stay required. Events are still created as not complete.
- New optional "Video playlist" link on an event, in the "Add multiple" events window and the event form. It must be a YouTube playlist link.
- Admin "Add multiple" battles: turning on "Add from video playlist" fills the playlist field with the picked event's playlist when it has one and the field is empty.
- Website: an event that is not complete is left out everywhere an event is shown: its page answers "Event not found" (404); it is not in the events list, search, filters, years, previous/next links, sitemap, site totals, league, venue and emcee event lists or counts. Its battles stay on the site but show no event (no name, link, date or venue), as if none were recorded; their league stays. Battle year pages, which go by the event's date, leave them out.
- Today 229 of 230 events are complete; only one ("Isabuhay Tournament", 2 battles) is not and leaves the site.

## Capabilities

### New Capabilities

### Modified Capabilities
- `event-management`: bulk-added events may skip location, date and picture; events take an optional video playlist link.
- `battle-management`: the playlist field is prefilled from the event's playlist.
- `event-pages`: events that are not complete are not shown on the website.

## Impact

- Migration: `events.youtube_playlist_url` (nullable, checked as a playlist link), and recreated `web_*` functions that read events (`web_event_detail`, `web_event_hit`, `web_search_events`, `web_filter_events`, `web_event_years` ×2, `web_event_neighbours`, `web_sitemap_rows`, `web_sitemap_page`, `web_site_stats`, `web_locations`, `web_top_locations`, `web_location_events`, `web_league_detail`, `web_leagues`, `web_emcee_latest_events`, `web_battle_card`, `web_battle_hit`, `web_battle_detail`, `web_battle_emcee_battles`, `web_battle_years`, `web_year_battles`, `web_search_battles`), plus a migration check.
- Admin: `src/api/events.ts`, `src/types/database.ts`, the Events "Add multiple" window, the event form, and the battles "Add multiple" window.
- Web: battle surfaces that link to the event unconditionally guard against a battle without an event.
- SEO: an incomplete event's page drops out of the sitemap and answers 404, which is intended; complete events keep every field titles, descriptions and structured data read.

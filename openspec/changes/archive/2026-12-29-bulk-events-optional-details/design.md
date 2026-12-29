# Design

## Context

`events.is_complete` already exists (default `false`); the admin's Complete switch sets it and "Add multiple" creates events as not complete. 229 of 230 events are complete today. The website reads events only through `web_*` SQL functions. Every battle today has an event, and battle cards carry an `event` object whose `_id` is `''` when there is none; the battle page already treats `''` as "no event", but the emcee page's battle list and the home page's featured battle link to the event unconditionally.

## Goals / Non-Goals

**Goals:** let bulk-added events skip location, date and picture; store an optional playlist per event and prefill it when adding battles; hide incomplete events from every public surface with one migration and small web guards.

**Non-Goals:** hiding the battles of an incomplete event (they keep showing, without the event); tournament dates and venues (a tournament keeps the dates and venues of its matches); a user's own feedback history, which keeps naming the event they wrote about; requiring a picture to mark an event complete.

## Decisions

- **Filter in the database.** One place; covers SSR HTML, sitemap, JSON-LD and the future mobile app. Functions are recreated from their latest definitions with only the event filter added, as `hide-incomplete-venues` did.
- **Event-level reads** (`web_event_detail`, `web_event_hit`, `web_search_events`, `web_filter_events`, `web_event_years` (both), `web_event_neighbours`, `web_sitemap_rows` 'events', `web_site_stats`, `web_location_events`, `web_locations`, `web_top_locations`, `web_league_detail` event count and latest events, `web_leagues` counts, `web_emcee_latest_events`) add `ev.is_complete`. `web_event_detail` returns null, so the existing not-found path answers 404.
- **Battle-level reads** keep the event join for the league and add a second join for the visible event: `left join public.events vev on vev.id = b.event_id and vev.is_complete`. Event name, id, slug, date and venue come from `vev`; the league still comes from the raw event. `web_battle_hit` returns `eventId` null for a hidden event. `web_year_battles` and `web_battle_years` join only complete events (they go by event date). `web_search_battles` sorts by the visible event's date. `web_battle_detail` takes the venue and reference target slugs from complete events only. Line search results only pass an event id used for filtering, so they are left alone.
- **Playlist column**: `events.youtube_playlist_url text` with a check that it is null or a youtube.com URL carrying a `list=` parameter. The admin validates with `extractYoutubePlaylistId` from `@battlerapph/utils` and stores the trimmed link. It is not read by the website. Column grants: `events` has no column-level grant restrictions (only `battles` does), so nothing to grant.
- **Prefill**: the battles "Add multiple" window loads the picked event's playlist (`useEventPlaylistQuery`), and an effect fills `playlistUrl` when the switch is on, the field is empty and a playlist is known. Only on change of event or switch, so clearing the field by hand is not undone until one of those changes.
- **Event form**: location and date are required only when Complete is on, so an incomplete bulk-added event can be edited (e.g. to add its playlist) before its details are known.

## Risks / Trade-offs

- Battles of an incomplete event show without an event or date for a while. Accepted: the user wants the event hidden; hiding its battles would touch emcee records, lyrics search and leaderboards.
- Copying large function bodies risks drift; the migration check runs the functions with one complete and one incomplete event.

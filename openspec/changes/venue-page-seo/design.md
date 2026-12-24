# Design

## Context

On 2026-12-25, 58 of 61 venues hold a real embed address, one a share link (The Takeover Lounge), one a whole iframe snippet (B-Side) and one a test value (`http://abc.com`). An embed address carries the map's centre (`!2d<lng>!3d<lat>`) and Google's id for the place (`!1s0x…:0x…`).

## Goals / Non-Goals

**Goals:** every venue with a map gets a working frame, a link and, where exact, coordinates, without anyone retyping 58 venues.

**Non-Goals:** a maps API or key, changes to the mobile app, `EventVenue` on other pages, clean-up of test venues.

## Decisions

- **Derive the link and coordinates from the embed address** instead of storing them. Storing would need a backfill and could disagree with the map shown. The link opens the same place through its id (`https://www.google.com/maps?cid=<id>`), or the coordinates when there is no id.
- **A stored share link wins over the derived one**, in a new column `google_maps_url`, so the embed column only ever holds embeds.
- **Coordinates only when the map was not dragged.** Google writes a pin with up to 7 decimals; a dragged map's centre has more and can be a kilometre off. Those venues get `hasMap` but no `geo`.
- **The website checks the embed address itself**, so a bad stored value hides the frame rather than showing an empty box.
- **Two read functions.** `web_location_stats` (battle count, top emcees) feeds the page. `web_location_lineups` (performers of the latest events) is only needed for structured data, so the route calls it outside the query cache and it is not embedded in the page a second time.
- **A battle in parts counts once**, as on league pages.
- **"Most appearances" needs a repeat.** With at least one emcee on two or more battles, those emcees are named with their counts, up to three. Otherwise the summary names three emcees who battled there.

## Risks / Trade-offs

- [Google changes the embed format] → The link and coordinates disappear; the frame keeps working.
- [Website deployed before the migration] → The migration is applied first; the page treats missing stats as no summary of battles.

## Migration Plan

Apply the migration, then deploy admin and website. Rollback is reverting the clients; the extra column and functions are harmless.

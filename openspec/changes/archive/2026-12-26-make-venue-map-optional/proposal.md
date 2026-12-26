# Proposal

## Why

Several venues are no longer on Google Maps, and admins need to add them with only a name and an address. The map fields stopped being required on 2026-12-25, but nothing on the form says so, and "N/A" (what admins type when a value does not exist) is refused as an invalid map address. Phone and email are required, and almost every venue stores "N/A" there, typed by hand each time. On the website, a venue without a map keeps an empty column where the map would be.

## What Changes

- Admin: both map fields are labelled optional, and "N/A" in either one counts as no map and is stored as empty.
- Admin: phone and email start as "N/A", on a new location and on an existing one that has none recorded.
- Web: a venue with no usable map gives the map's column to its events.

Out of scope: event pages, which show no map and only link to the venue; the mobile app, which already hides its maps button without a map; changing stored venues.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `catalog-management`: the Locations form accepts "N/A" as no map and defaults phone and email to "N/A".
- `venue-pages`: the layout of a venue page with no usable map.

## Impact

- `apps/admin`: location form drawer, map address checks, location save.
- `apps/web`: venue page.
- No migration: the map, phone and email columns are already nullable.

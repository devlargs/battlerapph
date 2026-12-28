# Proposal

## Why

The website home page's "Where it went down" band shows off the busiest venues. Two of them do not belong there: "Undisclosed Location" is a stand-in for events with no known venue, and the owner does not want "Baraks" featured. They take two of the eight tiles.

## What Changes

- The website's "Where it went down" band leaves out Undisclosed Location and Baraks. The next busiest venues take their places, so the band still lists up to 8.
- Both venues keep their pages, their events and their place on `/locations`, in search and in the "venues on file" total.
- Out of scope: the mobile app's band and the database.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `home-page`: the "Most-used venues" requirement names the venues left out.

## Impact

- `apps/web`: the home page component, its route loader, the top-venues hook and a new `lib/home-venues.ts`.
- No migration, dependency or environment variable.

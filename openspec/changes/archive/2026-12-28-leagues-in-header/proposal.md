# Proposal

## Why

The Leagues page can only be reached from the footer, so most visitors never see it. The header should list it with the other sections.

## What Changes

- The header and the mobile menu gain "Leagues", after "Venues", the same order as the footer. This replaces the choice made in `leagues-list-page` to keep the header unchanged.
- The header stops overflowing on small desktop windows. Six links already ran about 70 px past the edge at 1024 px; a seventh makes it 157 px, and 214 px when signed in. From 1024 to 1279 px the search box becomes the icon button phones already use, and the links sit closer together. From 1280 px the search box is slightly narrower.
- The spec calls the `/locations` link "Locations", but the site shows "Venues". The spec now matches the site.

Out of scope: the footer, the fallback pages, the mobile app and the Leagues page itself.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-navigation`: the header links to Leagues and fits its row at every desktop width.

## Impact

`apps/web/src/components/Navigation.tsx`, its test, and `apps/web/CHANGELOG.md`. No data or dependency changes.

# Design

## Context

See proposal.md for motivation. On 2026-12-25 there are 61 venues in 7 regions; 3 have no region (Cavite, Rizal, and one with no province either). Supabase's image resizing answers `FeatureNotEnabled` on this project's plan.

## Goals / Non-Goals

**Goals:** regions a crawler can read and link to; counts as text; lighter cards.

**Non-Goals:** region pages with their own address, map view, changes to the mobile app's list.

## Decisions

- **Sections with anchors, not a filter.** Anchors work without scripts and leave every venue on the page. Links are `/locations#central-visayas`.
- **Regions run from most venues to fewest**, ties by name, and venues without a region come last under "Region not recorded". Venues stay alphabetical in a region.
- **Provinces sit beside the region heading**, because people search "Cebu", not "Central Visayas".
- **`web_locations` returns `eventCount`, `firstEventYear` and `lastEventYear`** (Philippine time) from one grouped join, and drops the map address, which no list uses and which makes up about a third of the response.
- **Card pictures are stored copies in `locations.card_image`**, WebP, longest side at most 640 px. Alternatives: Supabase resizing (paid plan), resizing in the web server (a new dependency), a naming rule without a column (a missing copy would be a broken picture).
- **A trigger clears `card_image` when the picture changes without a new copy**, so a card never shows an old picture. The website then falls back to the original.
- **Admin failure to make a copy does not block the save**; the fallback covers it.

## Risks / Trade-offs

- [Website deployed before the migration] → The migration is applied first; the page treats missing counts as none recorded.
- [Losing the filter] → Jump links reach a region in one tap.

## Migration Plan

Apply the migration, backfill the copies, then deploy admin and website. Rollback is reverting the clients; the extra column and fields are harmless.

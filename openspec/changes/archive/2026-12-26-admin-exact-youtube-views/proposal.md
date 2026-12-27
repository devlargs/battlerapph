# Proposal

## Why

Admin tables shorten YouTube views to values like "64.2m", which hides the real number. Admins need the exact count without leaving the table.

## What Changes

- Hovering a YouTube views value in any admin table that shows it (Battles and Verses today) shows the exact stored count with thousands separators, for example "4,321,321" for "4.3m".
- The table cell keeps the short form, so column widths and sorting do not change.
- Out of scope: YouTube likes, the public website, and fetching fresh counts from YouTube on hover.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: adds a requirement that shortened YouTube views show the exact count on hover.

## Impact

- `apps/admin/src/components/YoutubeViews` (new), `BattlesTable.tsx` and `VersesTable.tsx`. No database, API or dependency change.

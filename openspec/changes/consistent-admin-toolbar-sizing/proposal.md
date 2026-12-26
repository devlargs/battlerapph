# Proposal

## Why

The toolbar above the admin lists mixes two control sizes: the All/Complete/Incomplete filter, "Advanced filters" and "Columns" are 30 px high, while the rows-per-page picker, search box, "Add multiple" and "Add" are 36 px. The shorter ones also sit at the top of the row instead of its middle, so the toolbar looks misaligned.

## What Changes

- Every control in the list page toolbar uses one height and text size (Mantine `sm`, 36 px) and is centred on the row.
- "Clear Filters" becomes a bordered icon button of that same height instead of a bare icon.
- Controls in the toolbar are evenly spaced, and wrap when the window is too narrow.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `admin-content-lists`: adds the rule that toolbar controls share one size and alignment.

## Impact

`apps/admin` only: `PageHeader`, `AdvancedFilters`, the shared table's `ColumnsMenu`, and the filter on the Battles, Verses, Emcees, Leagues, Locations and Events pages. No data or dependency changes.

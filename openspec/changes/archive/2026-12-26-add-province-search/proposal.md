# Proposal

## Why

The Province field of the location form lists more than 80 provinces and can only be scrolled, so finding one is slow when adding a venue.

## What Changes

- Admin: the Province field of the location form can be typed in to narrow the list, and Enter picks the first match.
- Admin: text that matches no province is never saved. The form asks for a province instead.
- Admin: choosing the current province again keeps it, where it used to clear the required field.

The form is shared, so this covers both creating and updating a location. Out of scope: searching by region or city, the province shown on other pages, and stored venues.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `catalog-management`: how a province is picked in the location form.

## Impact

- `apps/admin`: `ProvinceSelect` and the location form drawer. The list is already in the app, so there is no new request, dependency or migration.

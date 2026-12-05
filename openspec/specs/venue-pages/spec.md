# venue-pages Specification

## Purpose
Defines the public list of venues (locations) where battles were held and each venue's page.

## Requirements

### Requirement: Venue list
`/locations` SHALL list venues by name (up to 100) with picture, region, name, province and address.

#### Scenario: Opening venues
- **WHEN** a visitor opens `/locations`
- **THEN** venues are listed alphabetically

### Requirement: Region filter
When venues span two or more regions, the list SHALL offer region chips ("All" plus each region with counts) that filter the list; a region with no venues SHALL say "No venues in this region".

#### Scenario: Choosing a region
- **WHEN** a visitor picks a region chip
- **THEN** only venues in that region are shown

### Requirement: Venue page
`/locations/<id or slug>` SHALL show the venue's name, place and address, the events held there with a total, and an embedded map when one is set. An unknown venue SHALL show "Venue not found".

#### Scenario: Venue with a map
- **WHEN** a visitor opens a venue that has a map set
- **THEN** the map is shown under "On the map"

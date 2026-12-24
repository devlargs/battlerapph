# Spec Delta

## MODIFIED Requirements

### Requirement: Venue list
`/locations` SHALL list venues (up to 100) grouped under one heading per region, in the server HTML, each with picture, name as a heading below the region's, province and address. Regions SHALL run from most venues to fewest, equal ones by name, and venues with no region SHALL come last under "Region not recorded". Venues SHALL be alphabetical within a region. Each region heading SHALL be accompanied by its number of venues and the provinces they are in.

#### Scenario: Opening venues
- **WHEN** a visitor opens `/locations`
- **THEN** the region with the most venues comes first and its venues are listed alphabetically

#### Scenario: Region without scripts
- **WHEN** a crawler reads the server HTML of `/locations`
- **THEN** it finds a "Central Visayas" heading that names Cebu, followed by the venues in that region

#### Scenario: Venue with no region
- **WHEN** a venue has no region recorded
- **THEN** it is listed under "Region not recorded" after every region

## ADDED Requirements

### Requirement: Region links
When venues span two or more groups, the list SHALL offer links at the top, one per group with its number of venues, that jump to that group's heading and have an address that can be shared (`/locations#central-visayas`).

#### Scenario: Jumping to a region
- **WHEN** a visitor taps "Davao Region" at the top of the list
- **THEN** the page moves to the Davao Region heading and every other venue stays on the page

### Requirement: Venue event count
Each venue in the list SHALL say as text how many events it held and the years of its first and last dated event in Philippine time, a single year when they are the same and no years when none is dated. A venue with no events SHALL say "No events recorded".

#### Scenario: Venue used for years
- **WHEN** a venue held 12 events, the first in 2015 and the last in 2024
- **THEN** its card reads "12 events, 2015 to 2024"

#### Scenario: Venue used once
- **WHEN** a venue held one event, in 2019
- **THEN** its card reads "1 event, 2019"

## REMOVED Requirements

### Requirement: Region filter
**Reason**: A filter that runs in the browser gives search engines no region to read or link to.
**Migration**: Region sections with links at the top ("Venue list", "Region links").

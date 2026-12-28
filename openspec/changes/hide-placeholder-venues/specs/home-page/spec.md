# Home page

## MODIFIED Requirements

### Requirement: Most-used venues
The home page's "Where it went down" band SHALL list up to 8 venues that held 2 or more events, ordered by the number of events held (most first, then by name). Each venue SHALL show its picture, name, province and the number of events it held, and link to its venue page. The band SHALL leave out the venues Undisclosed Location and Baraks, whatever they are renamed to, and the next busiest venues SHALL take their places. The band SHALL also show the total number of venues on file and link to `/locations`. The band SHALL be hidden when no other venue held 2 or more events.

#### Scenario: Busiest venue first
- **WHEN** B-Side held 44 events and TIU Theater held 20
- **THEN** B-Side is listed before TIU Theater, and its tile says "44 events"

#### Scenario: One-off venue left out
- **WHEN** a venue held only 1 event
- **THEN** it is not listed in the band, though it still counts toward the venues on file

#### Scenario: Ties broken by name
- **WHEN** two venues held the same number of events
- **THEN** they are listed alphabetically

#### Scenario: No frequent venues
- **WHEN** no venue held 2 or more events
- **THEN** the band is not shown

#### Scenario: Left-out venues
- **WHEN** Baraks held 15 events and Undisclosed Location held 11, enough to rank among the 8 busiest
- **THEN** neither is listed in the band, the next two busiest venues are, and both still count toward the venues on file and stay on `/locations`

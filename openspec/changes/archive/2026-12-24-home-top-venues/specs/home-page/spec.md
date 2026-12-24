## MODIFIED Requirements

### Requirement: Other previews
The home page SHALL also show the 8 most-watched battles, up to 16 emcees with pictures, the 3 latest events, the most-used venues, and a "Search everything" prompt.

#### Scenario: Most watched
- **WHEN** a visitor opens the home page
- **THEN** "Most watched" lists the 8 battles with the most views

## ADDED Requirements

### Requirement: Most-used venues
The home page's "Where it went down" band SHALL list up to 8 venues that held 2 or more events, ordered by the number of events held (most first, then by name). Each venue SHALL show its picture, name, province and the number of events it held, and link to its venue page. The band SHALL also show the total number of venues on file and link to `/locations`. The band SHALL be hidden when no venue held 2 or more events.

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

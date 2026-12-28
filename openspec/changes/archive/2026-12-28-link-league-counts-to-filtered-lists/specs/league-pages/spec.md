## ADDED Requirements

### Requirement: League counts open filtered lists
Each count on a league page SHALL link to its list filtered by that league: events to `/events`, battles to `/battles`, emcees to `/emcees` and tournaments to `/tournaments`, and that list's total SHALL equal the count. The links SHALL look clickable without hovering and be in the page as first served. A count that is 0 or could not be read SHALL be plain text.

#### Scenario: Opening a league's battles
- **WHEN** a visitor on FlipTop's page clicks its number of battles
- **THEN** `/battles` opens with FlipTop chosen in the league filter and lists that many battles

#### Scenario: Opening a league's emcees
- **WHEN** a visitor on FlipTop's page clicks its number of emcees
- **THEN** `/emcees` opens with FlipTop chosen in the league filter and lists that many emcees

#### Scenario: League without tournaments
- **WHEN** a league has no tournaments
- **THEN** its tournaments count reads 0 and is not a link

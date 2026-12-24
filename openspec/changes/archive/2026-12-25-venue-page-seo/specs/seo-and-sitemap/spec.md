# Spec Delta

## MODIFIED Requirements

### Requirement: Event and venue structured data
An event page's event SHALL carry a description and an end date, its organiser SHALL be the league with the address of its league page, and every performer SHALL carry the address of their emcee page. An event page with battles SHALL also carry a list of them, each with its name and address. A venue page SHALL list up to 20 of its latest events, each with its name, address, start and end date, and performers with the address of their emcee page.

#### Scenario: Event organiser
- **WHEN** a search engine reads the page of a FlipTop event
- **THEN** the organiser is FlipTop with the address `/leagues/fliptop` on this site

#### Scenario: Event performers
- **WHEN** a search engine reads an event page with 14 emcees
- **THEN** it finds 14 performers, each with an `/emcees/…` address on this site

#### Scenario: Event battles
- **WHEN** a search engine reads an event page with 7 battles
- **THEN** it finds a list of 7 battle names and addresses

#### Scenario: Venue events
- **WHEN** a search engine reads a venue page with 25 events
- **THEN** the venue lists the 20 latest events, each with an end date and its performers

## ADDED Requirements

### Requirement: Venue on Google Maps in structured data
A venue page SHALL describe an event venue with its name, address, a link to it on Google Maps when known, and its coordinates when known exactly.

#### Scenario: Venue on the map
- **WHEN** a search engine reads the page of a venue whose map is centred on its pin
- **THEN** the venue has a Google Maps link, a latitude and a longitude

#### Scenario: Map moved off its pin
- **WHEN** a venue's stored map was dragged away from the pin
- **THEN** the venue has a Google Maps link and no coordinates

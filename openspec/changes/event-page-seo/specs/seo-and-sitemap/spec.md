# Spec Delta

## ADDED Requirements

### Requirement: Event share image
An event page's preview image SHALL be its poster. The page SHALL state the poster's width and height when its address carries them, and SHALL ask for the large preview only when the poster is known to be wider than tall; otherwise it SHALL ask for the small square preview (`summary`). An event without a poster SHALL use the site's default image with the large preview.

#### Scenario: Portrait poster
- **WHEN** an event whose poster is 640 by 960 is shared
- **THEN** the preview is the small square one, with the image stated as 640 by 960

#### Scenario: Landscape art
- **WHEN** an event whose picture is 1280 by 720 is shared
- **THEN** the preview is the large one, with the image stated as 1280 by 720

## MODIFIED Requirements

### Requirement: Event and venue structured data
An event page's event SHALL carry a description and an end date, its organiser SHALL be the league with the address of its league page, and every performer SHALL carry the address of their emcee page. An event page with battles SHALL also carry a list of them, each with its name and address. A venue page's place SHALL list up to 20 of its latest events, each with its name, date and address.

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
- **THEN** the place lists the 20 latest events

### Requirement: Event search snippet
An event page's title SHALL be "<league> <event> (<year>): Lineup, Results & Lyrics" in at most 70 characters, without repeating a league the event name already has, and without "Results" when no battle has a recorded result. When that is too long, the words after the year SHALL be shortened to "Results" ("Lineup" when none is recorded), then the league SHALL be left out, and the year SHALL be kept. Its description SHALL give the event's full date, its venue, how many battles it has and its first match-ups.

#### Scenario: Event with a card
- **WHEN** a search engine reads Unibersikulo 7, a FlipTop event at TIU Theater on 10 August 2019 with 9 battles and recorded results
- **THEN** the title is "FlipTop Unibersikulo 7 (2019): Lineup, Results & Lyrics" and the description names "August 10, 2019", TIU Theater, 9 battles and the first match-ups

#### Scenario: No recorded results
- **WHEN** none of the event's battles has a recorded result
- **THEN** the title ends with "Lineup & Lyrics"

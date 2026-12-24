## ADDED Requirements

### Requirement: League links
Wherever the website names a battle's, event's or tournament's league on the home page, on list cards and on battle, emcee, event, tournament and venue pages, the name SHALL link to that league's page. These links SHALL NOT lead to a search or filtered list. A missing league SHALL be shown without a link.

#### Scenario: League on the home page
- **WHEN** a visitor clicks "FlipTop" under a battle or event on the home page
- **THEN** `/leagues/fliptop` opens

#### Scenario: League on an event card
- **WHEN** a visitor clicks the league name on a card in `/events`
- **THEN** the league's page opens, while the rest of the card opens the event

## MODIFIED Requirements

### Requirement: Not-found page
An address that matches no page, or a battle, emcee, event, venue or league that does not exist, SHALL show a "Page not found" message inside the site's header and footer with a link back to the home page, and SHALL answer with HTTP 404.

#### Scenario: Unknown battle
- **WHEN** a visitor opens `/battles/does-not-exist`
- **THEN** the response is 404 and the page shows the header, a "Page not found" message with a link home, and the footer

#### Scenario: Unknown address
- **WHEN** a visitor opens `/no-such-page`
- **THEN** the response is 404 and the page shows the header, the "Page not found" message and the footer

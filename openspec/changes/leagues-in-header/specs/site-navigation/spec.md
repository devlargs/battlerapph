# Spec Delta

## MODIFIED Requirements

### Requirement: Header navigation
The header SHALL show the Battle Rap PH logo and links to Home, Emcees, Battles, Events, Tournaments, Venues and Leagues, in that order, marking the link whose section matches the first part of the current path. On screens narrower than 1024 px the links SHALL move into a menu drawer that closes with Esc.

#### Scenario: Active section
- **WHEN** a visitor is on `/emcees/some-emcee`
- **THEN** the Emcees link is marked active

#### Scenario: Tournament page
- **WHEN** a visitor is on `/tournaments/isabuhay-2026`
- **THEN** the Tournaments link is marked active

#### Scenario: League page
- **WHEN** a visitor is on `/leagues/fliptop`
- **THEN** the Leagues link is marked active

#### Scenario: Opening Leagues from the menu drawer
- **WHEN** a visitor on a phone opens the menu and taps Leagues
- **THEN** the `/leagues` page opens and the menu closes

## ADDED Requirements

### Requirement: Header fits on one row
From 1024 px up, the header's logo, links, search, theme and account controls SHALL fit on one row without overlapping or running past the edge, signed in or out. Where there is no room for the search box, an icon button that opens the same search SHALL take its place.

#### Scenario: Small desktop window
- **WHEN** a signed-in visitor opens the site in a window 1024 px wide
- **THEN** all seven links, the search icon button and the account controls show on one row, inside the page

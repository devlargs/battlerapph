# event-pages Specification

## Purpose
Defines the public event list and event pages showing each event's card of battles.

## Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (empty for all) and `sort` from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "A → Z" and "Z → A".

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1

### Requirement: Event matching
Event search SHALL match names or slugs containing the query, then close spellings of the name.

#### Scenario: Partial name
- **WHEN** a visitor types part of an event name
- **THEN** that event is listed

### Requirement: Event cards
Each event card SHALL show picture, league, name and date. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles by name with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served.

#### Scenario: Event without battles
- **WHEN** a visitor opens an event with no battles
- **THEN** the page says "No battles logged yet"

#### Scenario: Opening the venue
- **WHEN** a visitor clicks the location on an event page
- **THEN** that venue's page opens

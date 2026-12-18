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
The event list SHALL lay events out as a grid of cards, two across on phones and more on wider screens. Each event card SHALL show picture, league, name and date, and a link to its venue when the event has one. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

#### Scenario: Card grid
- **WHEN** a visitor opens `/events` on a phone
- **THEN** events are shown as cards two across, each with its picture, league, name and date

#### Scenario: Opening an event from its card
- **WHEN** a visitor clicks anywhere on an event card outside the venue link
- **THEN** that event's page opens

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles by name with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served. When the event has a poster, the page SHALL show the whole poster, uncropped and at its own proportions, and activating it SHALL open the poster full size over the page until the visitor closes it.

#### Scenario: Event without battles
- **WHEN** a visitor opens an event with no battles
- **THEN** the page says "No battles logged yet"

#### Scenario: Opening the venue
- **WHEN** a visitor clicks the location on an event page
- **THEN** that venue's page opens

#### Scenario: Wide poster
- **WHEN** a visitor opens an event whose poster is wider than it is tall
- **THEN** the whole poster is visible, with no part cut off

#### Scenario: Viewing the poster full size
- **WHEN** a visitor clicks or taps the poster
- **THEN** the poster opens full size over the page, and Escape or the close button returns to the page

#### Scenario: Event without a poster
- **WHEN** a visitor opens an event that has no poster
- **THEN** a placeholder shows in its place and nothing opens when it is clicked

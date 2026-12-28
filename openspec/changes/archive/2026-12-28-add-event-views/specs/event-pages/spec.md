# event-pages Delta

## MODIFIED Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "Most viewed" (`views_desc`), "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, and every other setting except the page SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to the whole list.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1

#### Scenario: Year address
- **WHEN** a visitor opens `/events?year=2019&sort=name_asc`
- **THEN** the address becomes `/events?year=2019` and only events held in 2019 are listed, newest first

#### Scenario: Searching from a year page
- **WHEN** a visitor on `/events?year=2019` types "ahon" in the filter box
- **THEN** events of every year matching "ahon" are listed

#### Scenario: Most viewed events
- **WHEN** a visitor picks "Most viewed" on `/events`
- **THEN** the address becomes `/events?sort=views_desc` and the event whose battles have the most YouTube views in total is listed first

#### Scenario: Most viewed in one league
- **WHEN** a visitor picks a league and then "Most viewed"
- **THEN** only that league's events are listed, most viewed first

### Requirement: Event cards
The event list SHALL lay events out as a grid of cards, two across on phones and more on wider screens. Each event card SHALL show picture, league, name and date, and, when the event has a venue, a link to it that reads as the venue's name. Under "Most viewed" each card SHALL also show the event's views when above 0. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

#### Scenario: Card grid
- **WHEN** a visitor opens `/events` on a phone
- **THEN** events are shown as cards two across, each with its picture, league, name and date

#### Scenario: Opening an event from its card
- **WHEN** a visitor clicks anywhere on an event card outside the venue link
- **THEN** that event's page opens

#### Scenario: Venue named on the card
- **WHEN** an event held at "The TakeOver Lounge" is listed
- **THEN** its card has a link reading "The TakeOver Lounge" to that venue's page

#### Scenario: Views on the card
- **WHEN** a visitor sorts events by "Most viewed"
- **THEN** each card with views shows its total, and the other sorts show none

## ADDED Requirements

### Requirement: Event views
An event's views SHALL be the YouTube views of all its battles added up, every part of a split battle included. "Most viewed" SHALL list the highest total first, and events without views last, newest first. The event page SHALL show the event's views next to its date, venue and number of battles, or "None yet" when there are none.

#### Scenario: Views on the event page
- **WHEN** a visitor opens an event whose battles have 2,000,000 and 50,000 views
- **THEN** the page shows 2,050,000 views for the event

#### Scenario: Event without views
- **WHEN** a visitor opens an event whose battles have no counted views
- **THEN** its views read "None yet"

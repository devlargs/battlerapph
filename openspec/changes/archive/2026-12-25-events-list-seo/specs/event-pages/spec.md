# Spec Delta

## ADDED Requirements

### Requirement: Events by year
The events list SHALL link, above the events and when not searching, to one page per year that has events, newest first, each with its number of events, and to the whole list. The links SHALL be in the page as first served, and the year being viewed SHALL be marked. Years SHALL follow the event's date in the Philippines; an event without a date SHALL be in no year. A year page's heading SHALL name the year.

#### Scenario: Year links
- **WHEN** a visitor opens `/events` and events were held in every year from 2010 to 2026
- **THEN** 17 year links are shown above the events, 2026 first

#### Scenario: Year page
- **WHEN** a visitor opens the 2019 page and 14 events were held that year
- **THEN** those 14 events are listed and the 2019 link is marked as the current one

#### Scenario: Event on New Year's Day
- **WHEN** an event is stored as 2018-12-31 17:00 UTC
- **THEN** it is listed under 2019

#### Scenario: Reaching any event
- **WHEN** a crawler starts at `/events` and follows links in the served pages
- **THEN** every event with a date is at most 3 clicks away

## MODIFIED Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, and every other setting except the page SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to the whole list.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1

#### Scenario: Year address
- **WHEN** a visitor opens `/events?year=2019&sort=name_asc`
- **THEN** the address becomes `/events?year=2019` and only events held in 2019 are listed, newest first

#### Scenario: Searching from a year page
- **WHEN** a visitor on `/events?year=2019` types "ahon" in the filter box
- **THEN** events of every year matching "ahon" are listed

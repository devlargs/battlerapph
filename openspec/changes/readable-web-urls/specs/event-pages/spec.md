# event-pages Specification Delta

## MODIFIED Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (a league's slug, empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "Most viewed" (`views_desc`), "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, narrowed to `league` when one is set, and the text query and the sort SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to every year.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1, and the address carries the league's slug, such as `/events?league=motus`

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

#### Scenario: Year of one league
- **WHEN** a visitor opens `/events?league=motus&year=2022`
- **THEN** only Motus events held in 2022 are listed, newest first

#### Scenario: Another league from a year page
- **WHEN** a visitor on a league's 2022 page picks another league
- **THEN** that league's events of every year are listed, from page 1

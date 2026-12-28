## MODIFIED Requirements

### Requirement: Battle list parameters
`/battles` SHALL read `q` (text, default empty), `page` (whole number from 1, default 1), `sort` (`highest_viewed` default, or `recent`; anything else means `highest_viewed`), `league` (a league id, default none) and `year` (four digits, default none) from the URL, and show 24 battles per page. When `year` is set the year page SHALL be shown and the other settings SHALL be dropped from the address.

#### Scenario: Unknown sort value
- **WHEN** a visitor opens `/battles?sort=oldest`
- **THEN** battles are sorted by most viewed

#### Scenario: Year with other settings
- **WHEN** a visitor opens `/battles?year=2019&page=3`
- **THEN** the address becomes `/battles?year=2019` and the year page is shown

### Requirement: Sort choice
Visitors SHALL be able to choose "Most viewed" or "Most recent" through links that keep the search text and the league; changing it SHALL return to page 1.

#### Scenario: Switching sort
- **WHEN** a visitor picks "Most recent"
- **THEN** the URL sort becomes `recent` and page 1 is shown

#### Scenario: Sort without scripts
- **WHEN** a crawler reads the server's HTML of `/battles`
- **THEN** it finds a link to `/battles?sort=recent`

### Requirement: Empty and error states
With no query, no league and no results the list SHALL say "No battles yet"; with a query and no results it SHALL say "No battles match" the query, with only a league and no results it SHALL say "No battles from this league", and both SHALL offer "Clear filter", which removes the query and the league; on failure it SHALL say "Could not load battles".

#### Scenario: No matches
- **WHEN** the filter matches no battle
- **THEN** the empty message and a "Clear filter" button are shown

## ADDED Requirements

### Requirement: Battle league filter
`/battles` SHALL offer a dropdown of every league. Picking one SHALL list only battles from that league's events, keep the query and the sort, and return to page 1. Page links SHALL keep the league.

#### Scenario: Picking a league
- **WHEN** a visitor on page 3 picks Motus in the league dropdown
- **THEN** page 1 of the battles from Motus events is listed and the address carries that league

#### Scenario: Filtered list as first served
- **WHEN** a visitor opens `/battles?league=<id>`
- **THEN** the served page lists that league's battles and their total

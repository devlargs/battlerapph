# tournament-pages Specification Delta

## MODIFIED Requirements

### Requirement: Tournament filters
The list SHALL read `league` and `year` from the URL (a league's slug and four digits, empty for all) and offer a league dropdown of leagues that have tournaments and a year dropdown of years that tournaments ran in. A year SHALL match a tournament whose dates include any day of that year; an undated tournament SHALL match no year. Filters at their default SHALL be left out of the address. When nothing matches, the page SHALL say so and offer to clear the filters.

#### Scenario: Filtering by league
- **WHEN** a visitor picks FlipTop in the league dropdown
- **THEN** only FlipTop's tournaments are listed and the address is `/tournaments?league=fliptop`

#### Scenario: Filtering by year
- **WHEN** a visitor picks 2026 in the year dropdown
- **THEN** only tournaments whose dates fall in 2026 are listed and the address is `/tournaments?year=2026`

#### Scenario: Nothing matches
- **WHEN** a visitor filters to a league and year with no tournament
- **THEN** the page says no tournaments match and offers a Clear filters button

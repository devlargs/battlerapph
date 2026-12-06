## ADDED Requirements

### Requirement: League entry links
League entries SHALL link to the events list filtered by that league (`/events?league=<league id>`). The site SHALL NOT link a league entry to a `/leagues` path. A league entry without a league id SHALL be shown without a link.

#### Scenario: League entry with an id
- **WHEN** the Leagues section lists a league with id `lg_1` and slug `fliptop`
- **THEN** the entry links to `/events?league=lg_1`

#### Scenario: No dead league links
- **WHEN** a visitor opens `/stats`
- **THEN** no entry links to a path under `/leagues`

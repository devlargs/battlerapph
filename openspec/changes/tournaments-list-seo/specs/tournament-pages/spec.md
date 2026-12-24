## ADDED Requirements

### Requirement: Champions table
Above its cards, `/tournaments` SHALL show a table of the listed tournaments that have a champion, in the list's order, with the year (year commenced, or the year of its last date), the tournament, the champion and the runner-up (the losing side of the final). The tournament and every emcee SHALL link to their page. The table SHALL be in the server HTML, SHALL follow the page's filters and SHALL be left out when no listed tournament has a champion. While Hide results is on, champions and runners-up SHALL show "Hidden".

#### Scenario: Champions by year
- **WHEN** a crawler reads `/tournaments`
- **THEN** the HTML has a table with a row for 2025 linking Isabuhay 2025, its champion Katana and its runner-up Lhipkram

#### Scenario: Undecided tournament
- **WHEN** Isabuhay 2026 has no champion
- **THEN** it has a card but no row in the table

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens `/tournaments`
- **THEN** the table names no champion and no runner-up

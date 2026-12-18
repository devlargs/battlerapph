## MODIFIED Requirements

### Requirement: Tournament list
`/tournaments` SHALL list every tournament, newest first by start date with undated tournaments first, each showing its picture, name, league, format, bracket size, year commenced (when set), dates, whether it is ongoing or complete, and its champion ("—" until decided), linking to its tournament page.

#### Scenario: Opening the list
- **WHEN** a visitor opens `/tournaments`
- **THEN** every tournament is listed with its league, format, bracket size, dates and champion

#### Scenario: Year commenced in the list
- **WHEN** "Isabuhay 2026" commenced in 2026
- **THEN** its row shows "Commenced 2026"

#### Scenario: Opening a tournament
- **WHEN** a visitor clicks "Isabuhay 2026" in the list
- **THEN** the page `/tournaments/isabuhay-2026` opens

### Requirement: Tournament page
`/tournaments/<slug or id>` SHALL show the tournament's name, picture, league, format, bracket size, year commenced ("—" when not set), dates and champion, and its bracket drawn two-sided like the admin bracket: the first half of each round on the left flowing right, the second half on the right flowing left, the Finals in the centre, with round names and connector lines. An unknown slug or id SHALL show the not-found page.

#### Scenario: Opening Isabuhay
- **WHEN** a visitor opens `/tournaments/isabuhay-2026`
- **THEN** the page shows Isabuhay 2026's details, including the year it commenced, and its two-sided bracket

#### Scenario: Unknown tournament
- **WHEN** a visitor opens `/tournaments/does-not-exist`
- **THEN** the not-found page is shown

#### Scenario: Narrow screen
- **WHEN** a visitor opens a 16-entrant bracket on a phone
- **THEN** the bracket keeps its two-sided shape and scrolls sideways

## MODIFIED Requirements

### Requirement: Tournament list
`/tournaments` SHALL list every tournament, newest first by start date with undated tournaments first, each showing its picture, name, league, format, bracket size, year commenced (when set), dates, whether it is ongoing or complete, and its champion ("—" until decided), linking to its tournament page. Tournaments SHALL be laid out as a grid of wide cards, one across on phones and more on wider screens, and each card SHALL show the whole picture without cropping it.

#### Scenario: Opening the list
- **WHEN** a visitor opens `/tournaments`
- **THEN** every tournament is listed with its league, format, bracket size, dates and champion

#### Scenario: Year commenced in the list
- **WHEN** "Isabuhay 2026" commenced in 2026
- **THEN** its row shows "Commenced 2026"

#### Scenario: Opening a tournament
- **WHEN** a visitor clicks "Isabuhay 2026" in the list
- **THEN** the page `/tournaments/isabuhay-2026` opens

#### Scenario: Whole picture shown
- **WHEN** a tournament's picture is a wide banner
- **THEN** its card shows the entire banner, with no part of it cut off

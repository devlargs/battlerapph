## MODIFIED Requirements

### Requirement: Tournaments page
The admin console SHALL have a Tournaments page, reached from the navigation, that lists tournaments with search by name and shows each one's name, league, format, bracket size, year commenced ("—" when not set), champion ("—" until decided) and picture. Each row SHALL open that tournament's bracket.

#### Scenario: Finding a tournament
- **WHEN** an admin searches "isabuhay" on the Tournaments page
- **THEN** every tournament whose name contains "Isabuhay" is listed

#### Scenario: Opening a bracket
- **WHEN** an admin clicks a tournament in the list
- **THEN** the console opens that tournament's bracket page

#### Scenario: Year commenced in the list
- **WHEN** "Isabuhay 2026" commenced in 2026
- **THEN** its row shows 2026 in the Commenced column

### Requirement: Tournament form
The tournament form SHALL take a name, league, format (1 on 1 or 2 on 2, default 1 on 1), bracket size (4, 8, 16 or 32 entrants, default 16), an optional year commenced (a year, not a day, since a tournament runs all year), an optional picture and a Complete switch. Name and league SHALL be required, and the name SHALL be unique ignoring case and surrounding spaces. The year commenced SHALL be between 1990 and 2100. Format and bracket size SHALL be set only when creating.

#### Scenario: Creating Isabuhay
- **WHEN** an admin creates "Isabuhay 2026" for FlipTop, 1 on 1, 16 entrants
- **THEN** the tournament is saved with an empty bracket of 8 opening matches, 4 quarterfinals, 2 semifinals and 1 final

#### Scenario: Editing a tournament
- **WHEN** an admin edits an existing tournament
- **THEN** the form offers name, league, year commenced, picture and Complete, and no format or bracket size

#### Scenario: Setting the year commenced
- **WHEN** an admin sets the year commenced of "Isabuhay 2026" to 2026 and saves
- **THEN** the tournament shows 2026 as its year commenced

#### Scenario: Clearing the year commenced
- **WHEN** an admin clears the year commenced and saves
- **THEN** the tournament has no year commenced

#### Scenario: Duplicate name
- **WHEN** an admin saves "isabuhay 2026 " while "Isabuhay 2026" exists
- **THEN** the save fails with a message that the name is taken

## ADDED Requirements

### Requirement: Bracket page details
The bracket page SHALL show the tournament's name, league, format, bracket size, year commenced (when set), champion and picture above the bracket.

#### Scenario: Year commenced on the bracket page
- **WHEN** an admin opens the bracket of a tournament that commenced in 2026
- **THEN** the page shows "Commenced 2026" under the tournament's name

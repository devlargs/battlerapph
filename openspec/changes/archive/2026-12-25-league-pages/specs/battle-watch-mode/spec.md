## MODIFIED Requirements

### Requirement: League reference links
A league highlight chip SHALL link to that league's page (`/leagues/<slug or id>`). A league highlight with no target league SHALL be shown as a chip without a link.

#### Scenario: Highlighting the battle's own league
- **WHEN** a line highlights the league the battle belongs to (id `lg_1`, slug `fliptop`)
- **THEN** its chip links to `/leagues/fliptop`

#### Scenario: Highlighting another league
- **WHEN** a line highlights a league with id `lg_2` that the battle does not belong to
- **THEN** its chip links to `/leagues/lg_2`

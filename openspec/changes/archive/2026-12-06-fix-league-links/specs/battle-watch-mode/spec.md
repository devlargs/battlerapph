## ADDED Requirements

### Requirement: League reference links
A league highlight chip SHALL link to the events list filtered by that league (`/events?league=<league id>`), and SHALL NOT link to a `/leagues` path. A league highlight with no target league SHALL be shown as a chip without a link.

#### Scenario: Highlighting the battle's own league
- **WHEN** a line highlights the league the battle belongs to (id `lg_1`, slug `fliptop`)
- **THEN** its chip links to `/events?league=lg_1`

#### Scenario: Highlighting another league
- **WHEN** a line highlights a league with id `lg_2` that the battle does not belong to
- **THEN** its chip links to `/events?league=lg_2`

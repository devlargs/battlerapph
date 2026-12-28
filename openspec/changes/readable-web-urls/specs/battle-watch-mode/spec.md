# battle-watch-mode Specification Delta

## ADDED Requirements

### Requirement: Emcee and event reference links
A chip that highlights an emcee or an event SHALL link to its page by slug, whether or not it is part of the battle. A record without a slug SHALL be linked by id.

#### Scenario: Emcee who is not in the battle
- **WHEN** a line highlights an emcee with slug `loonie` who did not take part in the battle
- **THEN** its chip links to `/emcees/loonie`

## MODIFIED Requirements

### Requirement: League reference links
A league highlight chip SHALL link to that league's page (`/leagues/<slug or id>`). A league highlight with no target league SHALL be shown as a chip without a link.

#### Scenario: Highlighting the battle's own league
- **WHEN** a line highlights the league the battle belongs to (id `lg_1`, slug `fliptop`)
- **THEN** its chip links to `/leagues/fliptop`

#### Scenario: Highlighting another league
- **WHEN** a line highlights a league with id `lg_2` and slug `motus` that the battle does not belong to
- **THEN** its chip links to `/leagues/motus`

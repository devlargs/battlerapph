## ADDED Requirements

### Requirement: Event battle matchup
A battle's matchup on the event page SHALL read "A vs B" when the battle has exactly two emcees. Otherwise it SHALL list every emcee separated by " · ".

#### Scenario: Team battle on an event page
- **WHEN** an event page lists a 2 vs 2 battle
- **THEN** its matchup lists all four emcees separated by " · ", not "A vs B"

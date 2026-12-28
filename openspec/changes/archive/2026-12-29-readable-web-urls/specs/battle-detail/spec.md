# battle-detail Specification Delta

## MODIFIED Requirements

### Requirement: Judges' decision
The page SHALL list each official judge with their name, who they voted for and their comment, or "No official decision recorded" when there are none. The name of a judge who is an emcee SHALL link to their profile by slug; any other judge's name SHALL be plain text.

#### Scenario: Battle without judging
- **WHEN** a battle has no judges recorded
- **THEN** the judges tab says "No official decision recorded"

#### Scenario: Judge who is not an emcee
- **WHEN** a battle was judged by someone who is not an emcee in the archive
- **THEN** their name is shown without a link

#### Scenario: Judge who is an emcee
- **WHEN** a battle was judged by the emcee with slug `batas`
- **THEN** the judge's name links to `/emcees/batas`

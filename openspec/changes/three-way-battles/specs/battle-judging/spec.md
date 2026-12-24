## MODIFIED Requirements

### Requirement: Votes
Every judge SHALL vote for exactly as many different emcees as the battle's format has winners (1 for 1v1, 1v1v1 and Royal Rumble, 2 for 2v2, 3 for 3v3, 5 for 5v5), each one of the battle's emcees, and SHALL include a non-empty comment. Saving judging that breaks this SHALL fail, through the console or the API.

#### Scenario: Vote for a non-participant
- **WHEN** judging includes a vote for an emcee not in the battle
- **THEN** the save fails

#### Scenario: Too few votes in a 2v2
- **WHEN** judging for a 2v2 battle has a judge with one vote
- **THEN** the save fails with `battle_judging_vote_count`

#### Scenario: Two votes in a three-way battle
- **WHEN** judging for a 1v1v1 battle has a judge with two votes
- **THEN** the save fails with `battle_judging_vote_count`

#### Scenario: Empty comment through the API
- **WHEN** judging is saved through the API with a judge whose comment is empty
- **THEN** the save fails with `battle_judging_content`

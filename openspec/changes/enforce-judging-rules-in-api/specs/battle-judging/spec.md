## MODIFIED Requirements

### Requirement: Votes
Every judge SHALL vote for exactly as many different emcees as the battle's format has winners (1 for 1v1 and Royal Rumble, 2 for 2v2, 3 for 3v3, 5 for 5v5), each one of the battle's emcees, and SHALL include a non-empty comment. Saving judging that breaks this SHALL fail, through the console or the API.

#### Scenario: Vote for a non-participant
- **WHEN** judging includes a vote for an emcee not in the battle
- **THEN** the save fails

#### Scenario: Too few votes in a 2v2
- **WHEN** judging for a 2v2 battle has a judge with one vote
- **THEN** the save fails with `battle_judging_vote_count`

#### Scenario: Empty comment through the API
- **WHEN** judging is saved through the API with a judge whose comment is empty
- **THEN** the save fails with `battle_judging_content`

## REMOVED Requirements

### Requirement: Console checks
**Reason**: These checks now apply to every caller, so they move into the "Judge eligibility" requirement.
**Migration**: See "Judge eligibility" below; the console keeps its messages.

## ADDED Requirements

### Requirement: Judge eligibility
Saving judging SHALL fail when an emcee judge is one of the battle's emcees (`battle_judging_battler`, shown as "Judge cannot be the same as battler"), when the same judge appears twice (`battle_judging_duplicate`), or when a judge id belongs to no existing emcee or judge (`battle_judging_unknown_judge`).

#### Scenario: Battler as judge
- **WHEN** judging names one of the battle's emcees as a judge
- **THEN** the save fails and the console shows "Judge cannot be the same as battler"

#### Scenario: Same judge twice
- **WHEN** judging lists the same judge twice
- **THEN** the save fails with `battle_judging_duplicate`

#### Scenario: Unknown judge id
- **WHEN** judging names a judge id that no emcee or judge has
- **THEN** the save fails with `battle_judging_unknown_judge`

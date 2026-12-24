# battle-judging Specification

## Purpose
Defines how admins record the official judges of a battle, their comments and votes.

## Requirements

### Requirement: Judging only for non-promo battles
Judging SHALL be offered only for non-promo battles; saving judging for a promo battle SHALL fail with `battle_judging_promo`.

#### Scenario: Promo battle
- **WHEN** judging is saved for a promo battle through the API
- **THEN** the save fails with `battle_judging_promo`

### Requirement: Judges
A judge SHALL be either an emcee or a non-emcee judge. A non-emcee judge given by name SHALL reuse the existing judge with that name ignoring case, or be created.

#### Scenario: New judge name
- **WHEN** judging is saved with a judge name no judge has
- **THEN** a new judge with that name is created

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

### Requirement: Saving replaces judging
Saving SHALL replace the battle's whole judging list in the given order and confirm "Judges updated successfully!".

#### Scenario: Removing a judge
- **WHEN** an admin removes a judge and saves
- **THEN** that judge no longer appears on the battle

### Requirement: Making a battle promo clears its judging
When a battle that is not promo is saved as promo, its stored judging SHALL be removed in the same save, so a promo battle never keeps judging.

#### Scenario: Judged battle made promo
- **WHEN** an admin switches promo on for a battle that has judging and saves
- **THEN** the battle has no judging, and the site shows no judges for it

#### Scenario: Promo switched back off
- **WHEN** an admin later switches that battle's promo off
- **THEN** it still has no judging until judging is entered again

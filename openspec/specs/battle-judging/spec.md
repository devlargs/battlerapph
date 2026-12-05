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
Every vote SHALL be for one of the battle's emcees; otherwise saving fails. The console SHALL require each judge to vote for exactly 1 emcee in 1v1, 2 in 2v2, 3 in 3v3 and 5 in 5v5, and require a comment.

#### Scenario: Vote for a non-participant
- **WHEN** judging includes a vote for an emcee not in the battle
- **THEN** the save fails

### Requirement: Console checks
The console SHALL reject a judge who is one of the battlers ("Judge cannot be the same as battler") and the same judge added twice.

#### Scenario: Battler as judge
- **WHEN** an admin picks one of the battle's emcees as judge
- **THEN** the console shows "Judge cannot be the same as battler"

### Requirement: Saving replaces judging
Saving SHALL replace the battle's whole judging list in the given order and confirm "Judges updated successfully!".

#### Scenario: Removing a judge
- **WHEN** an admin removes a judge and saves
- **THEN** that judge no longer appears on the battle

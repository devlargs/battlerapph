# battle-records Specification

## Purpose
Defines how emcee win/loss records and win rates are counted from battle results, as shown on the public site and in the admin console.

## Requirements

### Requirement: Which battles count
Only battles that are not promo battles, are not a part of another battle, and have at least one winner SHALL count toward records. Every participant of such a battle SHALL get one win if marked winner, otherwise one loss.

#### Scenario: Promo battle
- **WHEN** an emcee's only battle is a promo battle
- **THEN** their record is 0 wins and 0 losses

#### Scenario: Royal rumble
- **WHEN** a royal rumble with five emcees and one winner is counted
- **THEN** the winner gets one win and the other four each get one loss

#### Scenario: Two-part battle
- **WHEN** an emcee won a battle that was uploaded as part 1 and part 2
- **THEN** their record counts that battle as one win

### Requirement: Win rate
An emcee's win rate SHALL be wins × 100 / total counted battles, rounded to a whole number, and 0 when they have no counted battles.

#### Scenario: Even record
- **WHEN** an emcee has 1 win and 1 loss
- **THEN** their win rate is 50

### Requirement: Records for emcees without battles
Asking for the records of emcees who have no counted battles SHALL return zero wins and zero losses for each of them rather than omitting them.

#### Scenario: New emcee
- **WHEN** records are requested for an emcee with no battles
- **THEN** the result lists that emcee with 0 wins and 0 losses

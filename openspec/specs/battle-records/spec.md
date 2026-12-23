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
An emcee's win rate SHALL be wins × 100 / total battles in their record, rounded to a whole number, and 0 when their record has no battles.

#### Scenario: Even record
- **WHEN** an emcee has 1 win and 1 loss
- **THEN** their win rate is 50

### Requirement: Records for emcees without battles
Asking for the records of emcees who have no battles in their record SHALL return zero wins and zero losses for each of them rather than omitting them.

#### Scenario: New emcee
- **WHEN** records are requested for an emcee with no battles
- **THEN** the result lists that emcee with 0 wins and 0 losses

#### Scenario: Only team battles
- **WHEN** records are requested for an emcee whose only counted battles are 2 vs 2 battles
- **THEN** the result lists that emcee with 0 wins and 0 losses

### Requirement: Emcee record is FlipTop one-on-one
An emcee's record (wins and losses) and win rate SHALL count only counted one-on-one battles held in the FlipTop league. Team battles, Royal Rumbles and battles of other leagues or without a league SHALL NOT add to it.

#### Scenario: Team battle win
- **WHEN** an emcee has won 3 and lost 1 FlipTop one-on-one battles and also won a FlipTop 2 vs 2
- **THEN** their record is 3–1 and their win rate is 75

#### Scenario: Royal Rumble
- **WHEN** an emcee won a FlipTop Royal Rumble
- **THEN** that battle does not change their record

#### Scenario: Other league
- **WHEN** an emcee won a one-on-one battle in a league other than FlipTop
- **THEN** that battle does not change their record

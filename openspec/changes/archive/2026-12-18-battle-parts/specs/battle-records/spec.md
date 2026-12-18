# Spec Delta

## MODIFIED Requirements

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

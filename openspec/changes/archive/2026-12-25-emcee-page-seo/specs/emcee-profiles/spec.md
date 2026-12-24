# Spec Delta

## ADDED Requirements

### Requirement: Profile description from the archive
When an emcee has no bio, the profile SHALL show in its place a description built from their battles: the number of battles, the leagues, the first and last year, their FlipTop 1v1 wins and losses when they have any, and their latest battle with its opponents, event and date. Facts the archive does not hold SHALL be left out. An emcee with no battles SHALL be described as having none recorded yet. A bio, when there is one, SHALL be shown unchanged.

#### Scenario: Emcee without a bio
- **WHEN** a visitor opens the profile of an emcee with no bio, 5 FlipTop battles from 2012 to 2019, and 3 wins and 1 loss in FlipTop 1v1s
- **THEN** the profile says they have 5 recorded battles in FlipTop from 2012 to 2019, with 3 wins and 1 loss in FlipTop 1v1s, and names their latest battle

#### Scenario: No decided one-on-ones
- **WHEN** the emcee has no FlipTop 1v1 result
- **THEN** the description leaves wins and losses out

#### Scenario: Emcee without battles
- **WHEN** the emcee has no bio and no battles
- **THEN** the description says no battles are recorded yet

### Requirement: Most faced opponents
The profile SHALL list up to 6 of the emcee's opponents, each with picture, alias, number of battles against each other and a link to their profile. Opponents SHALL follow the battle history's opponent rules; battles whose sides are not known SHALL NOT count, and a battle uploaded in parts SHALL count once. The list SHALL be headed "Most faced" when any opponent was faced at least twice and "Opponents" otherwise, and SHALL be left out when there are no opponents.

#### Scenario: Repeat opponent
- **WHEN** an emcee battled Sinio three times and everyone else once
- **THEN** the list is headed "Most faced" and starts with Sinio and "3 battles", linking to Sinio's profile

#### Scenario: No repeat opponents
- **WHEN** an emcee battled each opponent once
- **THEN** the list is headed "Opponents"

#### Scenario: Teammates
- **WHEN** an emcee won a 2v2 with a partner
- **THEN** the two losing emcees count as opponents and the partner does not

### Requirement: Most faced order
The opponents list SHALL put the opponent with the most battles first, then the one with the most one-on-one battles, then the one faced most recently, then by alias.

#### Scenario: Royal Rumble after a one-on-one
- **WHEN** an emcee's battles are one 1v1 against Emcee B and a later Royal Rumble with ten others
- **THEN** the list starts with Emcee B

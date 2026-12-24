## MODIFIED Requirements

### Requirement: Battle form
The battle form SHALL take a name, format (default 1 on 1), event, emcees, winners chosen from those emcees, YouTube links, promo and Complete. Format SHALL be set when creating and when updating. Event SHALL be required, and SHALL be set when creating and when updating. Promo SHALL be set when creating and when updating, except on a part, which follows its main battle. Winners SHALL be hidden and cleared when promo is on.

#### Scenario: Turning on promo
- **WHEN** an admin switches promo on with winners chosen
- **THEN** the winners are cleared

#### Scenario: Making an existing battle promo
- **WHEN** an admin updates a Royal Rumble that has a winner and switches promo on
- **THEN** the battle is saved as promo with no winners, and its emcees' records no longer count it

#### Scenario: Making a promo battle a real battle
- **WHEN** an admin updates a promo 1v1 battle, switches promo off and picks one winner
- **THEN** the battle is saved as non-promo with that winner, and it counts toward both emcees' records

#### Scenario: Turning promo off without winners
- **WHEN** an admin switches promo off on a 1v1 battle that is not a part and saves with no winner
- **THEN** the save fails with `battle_winner_count`

#### Scenario: Part
- **WHEN** an admin updates a battle that is a part of another battle
- **THEN** the form shows no Promo switch

#### Scenario: Moving a battle to another event
- **WHEN** an admin updates a battle saved under the wrong event, picks the right event and saves
- **THEN** the battle is saved under the new event, keeping its emcees, winners, videos, verses and judging, and it shows that event's date

#### Scenario: Format on update
- **WHEN** an admin updates a battle
- **THEN** the form shows the event picker with the battle's current event, and the format picker with the battle's current format

#### Scenario: Fixing a battle's format
- **WHEN** an admin updates a 1v1 battle that was really a three-way battle, picks 1v1v1, adds the third emcee and keeps one winner
- **THEN** the battle is saved as 1v1v1 with its three emcees and that winner, keeping its name, event, videos and verses

#### Scenario: Moving a part away from its main battle
- **WHEN** an admin moves a battle that is part 2 of another battle to a different event
- **THEN** the save fails with `battle_part_event` and the battle stays in its event

## ADDED Requirements

### Requirement: Changing a battle's format
Saving a battle with a format different from its stored one SHALL check the emcee and winner counts against the new format, and SHALL remove the battle's stored judging. A battle bound to a tournament match SHALL keep its format; changing it SHALL fail with `tournament_battle_type`. Saving a battle without changing its format SHALL keep its judging.

#### Scenario: Judging dropped with the format
- **WHEN** an admin changes a judged 2v2 battle to 1v1 with two emcees and one winner
- **THEN** the battle is saved as 1v1 with no judging

#### Scenario: Wrong emcee count for the new format
- **WHEN** an admin changes a 1v1 battle to 1v1v1 and saves with its two emcees
- **THEN** the save fails with `battle_emcee_count` and the battle stays 1v1

#### Scenario: Battle in a bracket
- **WHEN** an admin changes the format of a battle bound to a tournament match
- **THEN** the save fails with `tournament_battle_type` and the battle keeps its format

#### Scenario: Same format keeps judging
- **WHEN** an admin renames a judged battle without changing its format
- **THEN** its judging is kept
